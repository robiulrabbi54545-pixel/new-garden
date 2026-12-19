<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use App\Models\StoreSetting;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;

class ShopController extends Controller
{
    public const CATEGORIES = [
        'All Hampers',
        'Tea & Coffee',
        'Cookies & Sweets',
        'Honey & Mugs',
        'Gift Boxes',
    ];

    public function index(Request $request)
    {
        $search = trim((string) $request->query('search', ''));
        $category = (string) $request->query('category', 'All Hampers');

        $query = Product::query()->latest();

        if (Schema::hasColumn('products', 'is_active')) {
            $query->where('is_active', true);
        }

        if ($category !== '' && $category !== 'All Hampers') {
            $query->where('category', $category);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhere('category', 'like', "%{$search}%");
            });
        }

        $products = $query->get();
        $featuredProduct = Product::where('is_featured', true)->first() ?? $products->first();
        $settings = StoreSetting::current();

        return view('shop.index', [
            'products' => $products,
            'featuredProduct' => $featuredProduct,
            'settings' => $settings,
            'categories' => self::CATEGORIES,
            'activeCategory' => $category,
            'search' => $search,
        ]);
    }

    public function show(Product $product)
    {
        $settings = StoreSetting::current();
        return view('shop.show', compact('product', 'settings'));
    }

    public function cart(Request $request)
    {
        $cart = session('cart', []);
        $settings = StoreSetting::current();
        $deliveryArea = $request->old('delivery_area', 'Inside Khulna');
        $subtotal = collect($cart)->sum(fn ($item) => ($item['price'] ?? 0) * ($item['quantity'] ?? 1));
        $deliveryCharge = count($cart) > 0
            ? ($deliveryArea === 'Outside Khulna' ? $settings->delivery_outside_khulna : $settings->delivery_inside_khulna)
            : 0;
        $total = $subtotal + $deliveryCharge;

        return view('shop.cart', compact('cart', 'subtotal', 'deliveryCharge', 'total', 'settings'));
    }

    public function addToCart(Request $request, Product $product)
    {
        $validated = $request->validate([
            'quantity' => 'nullable|integer|min:1|max:20',
        ]);

        $qty = (int) ($validated['quantity'] ?? 1);
        $cart = session('cart', []);

        if (isset($cart[$product->id])) {
            $cart[$product->id]['quantity'] += $qty;
        } else {
            $cart[$product->id] = [
                'id' => $product->id,
                'name' => $product->name,
                'category' => $product->category,
                'price' => $product->price,
                'image_url' => $product->image_url,
                'quantity' => $qty,
            ];
        }

        session(['cart' => $cart]);

        return back()->with('success', "{$product->name} added to your cart.");
    }

    public function updateCart(Request $request, int $id)
    {
        $validated = $request->validate([
            'action' => 'required|in:increment,decrement',
        ]);

        $cart = session('cart', []);

        if (isset($cart[$id])) {
            if ($validated['action'] === 'increment') {
                $cart[$id]['quantity'] = min(20, $cart[$id]['quantity'] + 1);
            } else {
                $cart[$id]['quantity'] -= 1;
                if ($cart[$id]['quantity'] <= 0) {
                    unset($cart[$id]);
                }
            }
            session(['cart' => $cart]);
        }

        return redirect()->route('shop.cart');
    }

    public function removeFromCart(int $id)
    {
        $cart = session('cart', []);
        unset($cart[$id]);
        session(['cart' => $cart]);

        return redirect()->route('shop.cart')->with('success', 'Item removed from cart.');
    }

    public function checkout(Request $request)
    {
        $cart = session('cart', []);

        if (empty($cart)) {
            return redirect()->route('shop.cart')->with('error', 'Your cart is empty.');
        }

        $validated = $request->validate([
            'customer_name' => 'required|string|min:2|max:120',
            'phone' => 'required|string|min:10|max:20',
            'delivery_area' => 'required|in:Inside Khulna,Outside Khulna',
            'address' => 'required|string|min:8|max:500',
        ]);

        // Re-verify authoritative prices from database
        $items = [];
        $subtotal = 0;

        foreach ($cart as $cartItem) {
            $product = Product::find($cartItem['id'] ?? 0);
            $qty = max(1, (int) ($cartItem['quantity'] ?? 1));
            if ($product) {
                $items[] = [
                    'product_id' => $product->id,
                    'name' => $product->name,
                    'price' => $product->price,
                    'quantity' => $qty,
                ];
                $subtotal += $product->price * $qty;
            }
        }

        if (empty($items)) {
            return redirect()->route('shop.cart')->with('error', 'Selected items are no longer available.');
        }

        $settings = StoreSetting::current();
        $deliveryCharge = $validated['delivery_area'] === 'Outside Khulna'
            ? $settings->delivery_outside_khulna
            : $settings->delivery_inside_khulna;
        $total = $subtotal + $deliveryCharge;

        $order = null;
        $maxRetries = 5;

        for ($attempt = 0; $attempt < $maxRetries; $attempt++) {
            try {
                $order = Order::create([
                    'order_number' => Order::generateUniqueOrderNumber(),
                    'customer_name' => $validated['customer_name'],
                    'phone' => $validated['phone'],
                    'delivery_area' => $validated['delivery_area'],
                    'address' => $validated['address'],
                    'items' => $items,
                    'subtotal' => $subtotal,
                    'delivery_charge' => $deliveryCharge,
                    'total' => $total,
                    'status' => 'Pending',
                ]);
                break;
            } catch (QueryException $e) {
                $sqlState = (string) ($e->errorInfo[0] ?? '');
                $driverCode = (int) ($e->errorInfo[1] ?? 0);
                $isDuplicate = $sqlState === '23000' || $driverCode === 1062;
                if (!$isDuplicate || $attempt === $maxRetries - 1) {
                    throw $e;
                }
            }
        }

        session()->forget('cart');

        return redirect()->route('shop.cart')
            ->with('order_confirmed', $order->order_number)
            ->with('success', "Order {$order->order_number} confirmed! Total payable on delivery: ৳" . number_format($total));
    }
}
