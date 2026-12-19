<?php

namespace App\Http\Controllers;

use App\Models\Admin;
use App\Models\Order;
use App\Models\Product;
use App\Models\StoreSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class AdminController extends Controller
{
    public function showLogin()
    {
        if (session()->has('admin_id')) {
            return redirect()->route('admin.dashboard');
        }

        return view('admin.login');
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|string',
            'password' => 'required|string',
        ]);

        $email = strtolower(trim($validated['email']));
        $password = trim($validated['password']);
        $throttleKey = Str::transliterate($email . '|' . $request->ip());
        $maxAttempts = (int) config('admin.login_max_attempts', 5);
        $decaySeconds = (int) config('admin.login_decay_seconds', 60);

        if (RateLimiter::tooManyAttempts($throttleKey, $maxAttempts)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return back()
                ->withInput($request->only('email'))
                ->with('error', "Too many failed login attempts. Please try again in {$seconds} seconds.");
        }

        $admin = Admin::whereRaw('LOWER(email) = ?', [$email])->first();

        if ($admin && Hash::check($password, $admin->password)) {
            RateLimiter::clear($throttleKey);
            session(['admin_id' => $admin->id, 'admin_email' => $admin->email]);
            $request->session()->regenerate();

            return redirect()->route('admin.dashboard')->with('success', "Welcome back, {$admin->name}.");
        }

        RateLimiter::hit($throttleKey, $decaySeconds);

        return back()
            ->withInput($request->only('email'))
            ->with('error', 'Invalid administrator email or password.');
    }

    public function logout(Request $request)
    {
        session()->forget(['admin_id', 'admin_email']);
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('admin.login')->with('success', 'Logged out successfully.');
    }

    public function dashboard(Request $request)
    {
        $orderQuery = Order::query()->latest();
        $orderStatus = (string) $request->query('status', 'All');
        $orderSearch = trim((string) $request->query('order_search', ''));

        if (in_array($orderStatus, ['Pending', 'Completed'], true)) {
            $orderQuery->where('status', $orderStatus);
        }
        if ($orderSearch !== '') {
            $orderQuery->where(function ($q) use ($orderSearch) {
                $q->where('order_number', 'like', "%{$orderSearch}%")
                  ->orWhere('customer_name', 'like', "%{$orderSearch}%")
                  ->orWhere('phone', 'like', "%{$orderSearch}%");
            });
        }

        $productQuery = Product::query()->latest();
        $productSearch = trim((string) $request->query('product_search', ''));

        if ($productSearch !== '') {
            $productQuery->where(function ($q) use ($productSearch) {
                $q->where('name', 'like', "%{$productSearch}%")
                  ->orWhere('slug', 'like', "%{$productSearch}%")
                  ->orWhere('category', 'like', "%{$productSearch}%")
                  ->orWhere('description', 'like', "%{$productSearch}%")
                  ->orWhere('whats_inside', 'like', "%{$productSearch}%");
            });
        }

        $products = $productQuery->get();
        $activeHampersCount = Schema::hasColumn('products', 'is_active')
            ? Product::activeHampers()->count()
            : Product::query()
                ->where(function ($q) {
                    $q->where('category', 'Gift Boxes')
                      ->orWhereRaw('LOWER(name) LIKE ?', ['%hamper%']);
                })
                ->count();

        $orders = $orderQuery->get();
        $allOrders = Order::all();
        $totalRevenue = $allOrders->sum('total');
        $completedRevenue = $allOrders->where('status', 'Completed')->sum('total');
        $pendingCount = $allOrders->where('status', 'Pending')->count();
        $admin = Admin::find(session('admin_id'));
        $settings = StoreSetting::current();

        return view('admin.dashboard', compact(
            'products',
            'activeHampersCount',
            'productSearch',
            'orders',
            'totalRevenue',
            'completedRevenue',
            'pendingCount',
            'orderStatus',
            'orderSearch',
            'admin',
            'settings'
        ));
    }

    public function storeProduct(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|min:2|max:150',
            'category' => 'required|in:Tea & Coffee,Cookies & Sweets,Honey & Mugs,Gift Boxes',
            'price' => 'required|integer|min:50',
            'description' => 'required|string|min:10|max:2000',
            'whats_inside' => 'nullable|string|max:1000',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
            'image_url' => 'nullable|url|max:500',
        ]);

        $imagePath = $validated['image_url'] ?? null;

        if ($request->hasFile('image')) {
            $imagePath = $this->moveUploadedImage($request->file('image'), 'uploads/products');
        }

        $insideItems = collect(preg_split('/[\r\n,]+/', (string) ($validated['whats_inside'] ?? '')))
            ->map(fn ($item) => trim($item))
            ->filter()
            ->values()
            ->all();

        Product::create([
            'name' => trim($validated['name']),
            'slug' => Str::slug($validated['name']) . '-' . time(),
            'category' => $validated['category'],
            'price' => $validated['price'],
            'description' => trim($validated['description']),
            'whats_inside' => !empty($insideItems) ? $insideItems : ['Curated Gift Box'],
            'image_path' => $imagePath,
            'is_featured' => false,
        ]);

        return redirect()->route('admin.dashboard')->with('success', 'New gift hamper added successfully.');
    }

    public function editProduct(Product $product)
    {
        return view('admin.edit-product', compact('product'));
    }

    public function updateProduct(Request $request, Product $product)
    {
        $validated = $request->validate([
            'name' => 'required|string|min:2|max:150',
            'category' => 'required|in:Tea & Coffee,Cookies & Sweets,Honey & Mugs,Gift Boxes',
            'price' => 'required|integer|min:50',
            'description' => 'required|string|min:10|max:2000',
            'whats_inside' => 'nullable|string|max:1000',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
            'image_url' => 'nullable|url|max:500',
        ]);

        $imagePath = $product->image_path;

        if (!empty($validated['image_url'])) {
            $imagePath = trim($validated['image_url']);
        }

        if ($request->hasFile('image')) {
            $this->deleteLocalImage($product->image_path);
            $imagePath = $this->moveUploadedImage($request->file('image'), 'uploads/products');
        }

        $insideItems = collect(preg_split('/[\r\n,]+/', (string) ($validated['whats_inside'] ?? '')))
            ->map(fn ($item) => trim($item))
            ->filter()
            ->values()
            ->all();

        $product->update([
            'name' => trim($validated['name']),
            'slug' => Str::slug($validated['name']) . '-' . $product->id,
            'category' => $validated['category'],
            'price' => $validated['price'],
            'description' => trim($validated['description']),
            'whats_inside' => !empty($insideItems) ? $insideItems : ['Curated Gift Box'],
            'image_path' => $imagePath,
        ]);

        return redirect()->route('admin.dashboard')->with('success', "Updated \"{$product->name}\" successfully.");
    }

    public function toggleFeaturedProduct(Product $product)
    {
        Product::query()->update(['is_featured' => false]);
        $product->update(['is_featured' => true]);

        return redirect()->route('admin.dashboard')
            ->with('success', "\"{$product->name}\" is now featured on the homepage hero banner.");
    }

    public function destroyProduct(Product $product)
    {
        $this->deleteLocalImage($product->image_path);
        $product->delete();

        return redirect()->route('admin.dashboard')->with('success', 'Hamper deleted successfully.');
    }

    public function toggleOrderStatus(Order $order)
    {
        $order->update([
            'status' => $order->status === 'Pending' ? 'Completed' : 'Pending',
        ]);

        return redirect()->route('admin.dashboard')
            ->with('success', "Order {$order->order_number} updated to {$order->status}.");
    }

    public function destroyOrder(Order $order)
    {
        $orderNumber = $order->order_number;
        $order->delete();

        return redirect()->route('admin.dashboard')
            ->with('success', "Order {$orderNumber} removed.");
    }

    public function showSettings()
    {
        $admin = Admin::findOrFail(session('admin_id'));
        $settings = StoreSetting::current();

        return view('admin.settings', compact('admin', 'settings'));
    }

    public function updateProfile(Request $request)
    {
        $admin = Admin::findOrFail(session('admin_id'));

        $validated = $request->validate([
            'name' => 'required|string|min:2|max:120',
            'email' => 'required|string|max:150|unique:admins,email,' . $admin->id,
            'phone' => 'nullable|string|max:30',
            'avatar' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
            'avatar_url' => 'nullable|url|max:500',
            'remove_avatar' => 'nullable|boolean',
        ]);

        $avatarPath = $admin->avatar_path;

        if (!empty($validated['remove_avatar'])) {
            $this->deleteLocalImage($admin->avatar_path);
            $avatarPath = null;
        } elseif (!empty($validated['avatar_url'])) {
            $avatarPath = trim($validated['avatar_url']);
        }

        if ($request->hasFile('avatar')) {
            $this->deleteLocalImage($admin->avatar_path);
            $avatarPath = $this->moveUploadedImage($request->file('avatar'), 'uploads/avatars');
        }

        $admin->update([
            'name' => trim($validated['name']),
            'email' => strtolower(trim($validated['email'])),
            'phone' => trim((string) ($validated['phone'] ?? '')),
            'avatar_path' => $avatarPath,
        ]);

        session(['admin_email' => $admin->email]);

        return redirect()->route('admin.settings')->with('success', 'Admin profile updated successfully.');
    }

    public function updatePassword(Request $request)
    {
        $admin = Admin::findOrFail(session('admin_id'));

        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'new_password' => ['required', 'string', Password::min(12), 'confirmed'],
        ]);

        if (!Hash::check(trim($validated['current_password']), $admin->password)) {
            return back()->with('error', 'Current password is incorrect.');
        }

        $admin->update([
            'password' => Hash::make(trim($validated['new_password'])),
        ]);

        return redirect()->route('admin.settings')->with('success', 'Password changed successfully.');
    }

    public function updateStoreSettings(Request $request)
    {
        $validated = $request->validate([
            'store_name' => 'required|string|min:2|max:120',
            'tagline' => 'nullable|string|max:200',
            'location' => 'nullable|string|max:120',
            'contact_phone' => 'nullable|string|max:40',
            'delivery_inside_khulna' => 'required|integer|min:0|max:5000',
            'delivery_outside_khulna' => 'required|integer|min:0|max:5000',
            'hero_headline' => 'nullable|string|max:180',
            'hero_subtext' => 'nullable|string|max:600',
        ]);

        $settings = StoreSetting::first() ?? new StoreSetting();
        $settings->fill([
            'store_name' => trim($validated['store_name']),
            'tagline' => trim((string) ($validated['tagline'] ?? '')) ?: 'Handcrafted Cha, Coffee & Sweet Gift Hampers',
            'location' => trim((string) ($validated['location'] ?? '')) ?: 'Khulna, Bangladesh',
            'contact_phone' => trim((string) ($validated['contact_phone'] ?? '')) ?: '+880 1700-000000',
            'delivery_inside_khulna' => (int) $validated['delivery_inside_khulna'],
            'delivery_outside_khulna' => (int) $validated['delivery_outside_khulna'],
            'hero_headline' => trim((string) ($validated['hero_headline'] ?? '')) ?: 'Handcrafted Cha, Coffee & Sweet Hampers',
            'hero_subtext' => trim((string) ($validated['hero_subtext'] ?? '')),
        ]);
        $settings->save();

        return redirect()->route('admin.settings')->with('success', 'Storefront and delivery settings updated.');
    }

    // Legacy combined endpoint kept for backwards compatibility
    public function updateSettings(Request $request)
    {
        return $this->updateProfile($request);
    }

    private function moveUploadedImage($file, string $folder = 'uploads/products'): string
    {
        $destination = public_path($folder);
        if (!File::isDirectory($destination)) {
            File::makeDirectory($destination, 0755, true);
        }
        $filename = time() . '-' . Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME))
            . '.' . $file->getClientOriginalExtension();
        $file->move($destination, $filename);

        return $folder . '/' . $filename;
    }

    private function deleteLocalImage(?string $imagePath): void
    {
        if ($imagePath && !Str::startsWith($imagePath, ['http://', 'https://'])) {
            $fullPath = public_path($imagePath);
            if (File::exists($fullPath)) {
                File::delete($fullPath);
            }
        }
    }
}
