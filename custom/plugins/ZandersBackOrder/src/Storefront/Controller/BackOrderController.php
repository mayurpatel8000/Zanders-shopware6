<?php declare(strict_types=1);

namespace Zanders\BackOrder\Storefront\Controller;

use Shopware\Core\Framework\Log\Package;
use Shopware\Core\Framework\Uuid\Uuid;
use Shopware\Core\System\SalesChannel\SalesChannelContext;
use Shopware\Storefront\Controller\StorefrontController;
use Shopware\Storefront\Page\GenericPageLoaderInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Zanders\BackOrder\Service\BackOrderService;

#[Package('storefront')]
#[Route(defaults: ['_routeScope' => ['storefront']])]
class BackOrderController extends StorefrontController
{
    public function __construct(
        private readonly BackOrderService $backOrderService,
        private readonly GenericPageLoaderInterface $genericPageLoader
    ) {
    }

    #[Route(path: '/zanders/back-order/subscribe', name: 'frontend.zanders.back_order.subscribe', methods: ['POST'], defaults: ['_httpCache' => false, 'XmlHttpRequest' => true])]
    public function subscribe(Request $request, SalesChannelContext $context): JsonResponse
    {
        $productId = (string) $request->request->get('productId', '');
        if (!Uuid::isValid($productId)) {
            return new JsonResponse(['success' => false, 'message' => 'Invalid product ID.'], Response::HTTP_BAD_REQUEST);
        }

        $customer = $context->getCustomer();
        $email = $customer !== null && !$customer->getGuest()
            ? $customer->getEmail()
            : (string) $request->request->get('email', '');

        if (!filter_var($email, \FILTER_VALIDATE_EMAIL)) {
            return new JsonResponse([
                'success' => false,
                'requiresEmail' => true,
                'message' => 'Please enter a valid email address.',
            ], Response::HTTP_BAD_REQUEST);
        }

        $qty = max(1, (int) $request->request->get('quantity', 1));
        $type = (string) $request->request->get('type', 'notify');

        $this->backOrderService->subscribe(
            $productId,
            $context->getSalesChannelId(),
            $email,
            $customer !== null && !$customer->getGuest() ? $customer->getId() : null,
            $qty,
            $type,
            $context->getContext()
        );

        $session = $request->hasSession() ? $request->getSession() : null;
        if ($session !== null) {
            $session->set('zanders_back_order_email', mb_strtolower(trim($email)));
        }

        return new JsonResponse([
            'success' => true,
            'subscribed' => true,
            'statusText' => 'You Will Be Notified When This Item Is Back In Stock',
        ]);
    }

    #[Route(path: '/zanders/back-order/unsubscribe', name: 'frontend.zanders.back_order.unsubscribe', methods: ['POST'], defaults: ['_httpCache' => false, 'XmlHttpRequest' => true])]
    public function unsubscribe(Request $request, SalesChannelContext $context): JsonResponse
    {
        $productId = (string) $request->request->get('productId', '');
        if (!Uuid::isValid($productId)) {
            return new JsonResponse(['success' => false], Response::HTTP_BAD_REQUEST);
        }

        $customer = $context->getCustomer();
        $email = $customer !== null && !$customer->getGuest()
            ? $customer->getEmail()
            : ($request->hasSession() ? (string) $request->getSession()->get('zanders_back_order_email', '') : '');

        $this->backOrderService->unsubscribe(
            $productId,
            $email,
            $customer !== null && !$customer->getGuest() ? $customer->getId() : null,
            $context->getContext()
        );

        return new JsonResponse(['success' => true, 'subscribed' => false]);
    }

    #[Route(path: '/zanders/back-order/status', name: 'frontend.zanders.back_order.status', methods: ['GET'], defaults: ['_httpCache' => false, 'XmlHttpRequest' => true])]
    public function status(Request $request, SalesChannelContext $context): JsonResponse
    {
        $rawIds = (string) $request->query->get('productIds', '');
        $productIds = array_values(array_filter(
            array_map('trim', explode(',', $rawIds)),
            static fn (string $id): bool => Uuid::isValid($id)
        ));

        $customer = $context->getCustomer();
        $email = $customer !== null && !$customer->getGuest()
            ? $customer->getEmail()
            : ($request->hasSession() ? (string) $request->getSession()->get('zanders_back_order_email', '') : '');

        $subscribedIds = $this->backOrderService->getSubscribedProductIds(
            $productIds,
            $email,
            $customer !== null && !$customer->getGuest() ? $customer->getId() : null,
            $context->getContext()
        );

        return new JsonResponse([
            'success' => true,
            'subscribedProductIds' => $subscribedIds,
        ]);
    }

    #[Route(path: '/account/back-orders', name: 'frontend.account.back_orders.page', methods: ['GET'], defaults: ['_loginRequired' => true, '_noStore' => true])]
    public function accountBackOrders(Request $request, SalesChannelContext $context): Response
    {
        $page = $this->genericPageLoader->load($request, $context);
        $customer = $context->getCustomer();
        $subscriptions = $customer !== null
            ? $this->backOrderService->getCustomerSubscriptions($customer->getId(), $context->getContext())
            : [];

        return $this->renderStorefront('@ZandersBackOrder/storefront/page/account/back-orders/index.html.twig', [
            'page' => $page,
            'subscriptions' => $subscriptions,
        ]);
    }
}
