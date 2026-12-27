<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\GalleryImage;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Review;
use App\Models\SellerProfile;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create core users: admin, seller, buyer (preserve existing records if already created).
        $admin = User::firstOrCreate(
            ['email' => 'admin@craftsphere.com'],
            [
                'full_name' => 'Admin CraftSphere',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'phone' => '+94771234567',
                'address' => 'Colombo, Sri Lanka',
                'status' => 'active',
            ]
        );

        $seller = User::firstOrCreate(
            ['email' => 'seller@craftsphere.com'],
            [
                'full_name' => 'Kusal Mendis (Artisan)',
                'password' => Hash::make('password'),
                'role' => 'seller',
                'phone' => '+94777654321',
                'address' => 'Galle, Sri Lanka',
                'status' => 'active',
            ]
        );

        $buyer = User::firstOrCreate(
            ['email' => 'buyer@craftsphere.com'],
            [
                'full_name' => 'John Doe',
                'password' => Hash::make('password'),
                'role' => 'buyer',
                'phone' => '+94778888888',
                'address' => 'Kandy, Sri Lanka',
                'status' => 'active',
            ]
        );

        // 2. Add seller profile details for the seller user.
        SellerProfile::firstOrCreate(
            ['user_id' => $seller->id],
            [
                'shop_name' => 'Southern Wood & Clay Crafts',
                'experience_years' => 12,
                'seller_rating' => 4.8,
                'verified_status' => 'verified',
                'description' => 'Authentic hand-carved wooden sculptures, traditional Sri Lankan masks, and terracotta clay pottery hand-crafted in Galle using centuries-old heritage methods.',
                'location' => 'Galle, Southern Province',
            ]
        );

        // 3. Add product categories used by the shop.
        $cats = [
            ['category_name' => 'Clay Pottery', 'description' => 'Earthy pots, terracotta kitchenware, vases, and decorative clay items.'],
            ['category_name' => 'Wooden Carvings', 'description' => 'Intricate wood sculptures, wall hangings, panels, and home decor items.'],
            ['category_name' => 'Batik & Handloom', 'description' => 'Beautiful hand-dyed fabrics, clothing, table runners, and traditional clothing.'],
            ['category_name' => 'Traditional Masks', 'description' => 'Famous Sri Lankan cultural masks like Ves, Raksha, and Gurulu, hand-painted and carved.'],
            ['category_name' => 'Brassware', 'description' => 'Oil lamps, ornamental trays, wall plates, and miniature brass sculptures.'],
            ['category_name' => 'Reed & Palmyrah Weaving', 'description' => 'Woven bags, mats, baskets, and utility boxes made from natural palmyrah and reed fibers.'],
            ['category_name' => 'Crochet', 'description' => 'Handmade crochet bags, accessories, home decor, and wearable yarn crafts.'],
        ];

        $categoryModels = [];
        foreach ($cats as $cat) {
            $categoryModels[] = Category::updateOrCreate(
                ['category_name' => $cat['category_name']],
                ['description' => $cat['description']]
            );
        }

        // 4. Add sample products and images.
        $productsData = [
            [
                'category_index' => 3, // Traditional Masks
                'product_name' => 'Traditional Gurulu Raksha Mask',
                'description' => 'Handcrafted Gurulu Raksha (Eagle Demon) mask made from light Kaduru wood. Hand-painted in vibrant natural color dyes. Believed to ward off evil and bring good luck.',
                'price' => 4500.00,
                'stock_qty' => 5,
                'material' => 'Kaduru Wood (Strychnos nux-vomica)',
                'handmade_time' => '4 days',
                'images' => [
                    'https://images.unsplash.com/photo-1590073844006-33379778ae09?auto=format&fit=crop&q=80&w=800',
                ],
            ],
            [
                'category_index' => 0, // Clay Pottery
                'product_name' => 'Terracotta Clay Currying Pot (Set of 3)',
                'description' => 'Traditional Sri Lankan clay pots (Kala) used for authentic woodfire cooking. Retains natural food moisture and flavors. Heat-resistant and direct stove friendly.',
                'price' => 1800.00,
                'stock_qty' => 15,
                'material' => 'Natural Red Clay',
                'handmade_time' => '2 days',
                'images' => [
                    'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&q=80&w=800',
                ],
            ],
            [
                'category_index' => 1, // Wooden Carvings
                'product_name' => 'Hand-Carved Elephant Walk Statue',
                'description' => 'Exquisitely detailed elephant walking statue carved out of a single block of dark ebony wood. Polished to a semi-gloss natural finish. Great as a centerpiece.',
                'price' => 9500.00,
                'stock_qty' => 3,
                'material' => 'Ebony Wood',
                'handmade_time' => '7 days',
                'images' => [
                    'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
                ],
            ],
            [
                'category_index' => 4, // Brassware
                'product_name' => 'Traditional Brass Oil Lamp (Pahana)',
                'description' => 'Standing oil lamp with 5 wicks and a decorative swan (Hansa) emblem at the top. Hand-polished high-quality brass. Essential for Sri Lankan auspicious ceremonies and home decor.',
                'price' => 12500.00,
                'stock_qty' => 4,
                'material' => 'Solid Brass',
                'handmade_time' => '5 days',
                'images' => [
                    'https://images.unsplash.com/photo-1606293926075-69a007f4e863?auto=format&fit=crop&q=80&w=800',
                ],
            ],
            [
                'category_index' => 5, // Reed & Palmyrah Weaving
                'product_name' => 'Woven Palmyrah Storage Basket Set',
                'description' => 'Eco-friendly nested storage boxes handcrafted using wild palmyrah leaves in Jaffna. Dyed with herbal colors. Extremely durable, lightweight, and bio-degradable.',
                'price' => 2400.00,
                'stock_qty' => 10,
                'material' => 'Palmyrah Leaves',
                'handmade_time' => '3 days',
                'images' => [
                    'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&q=80&w=800',
                ],
            ],
            [
                'category_index' => 2, // Batik & Handloom
                'product_name' => 'Blue Ocean Handloom Saree',
                'description' => 'Premium handloom cotton saree woven by rural women artisans in the Central Province. Features traditional Dumbara design patterns. Breathable, elegant, and comes with unstitched blouse piece.',
                'price' => 16000.00,
                'stock_qty' => 2,
                'material' => '100% Organic Handloom Cotton',
                'handmade_time' => '10 days',
                'images' => [
                    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
                ],
            ],
            [
                'category_index' => 6, // Crochet
                'product_name' => 'Crochet Bag',
                'description' => 'It can be customized to any color and size. It is made with 100% cotton yarn. It is a perfect gift for your loved ones.',
                'price' => 6000.00,
                'stock_qty' => 6,
                'material' => '100% T shirt Yan',
                'handmade_time' => '6 days',
                'images' => [
                    'products/crochet_bag.jpg',
                ],
            ],
        ];

        foreach ($productsData as $prod) {
            $catModel = $categoryModels[$prod['category_index']];
            $productModel = Product::updateOrCreate(
                [
                    'product_name' => $prod['product_name'],
                    'seller_id' => $seller->id,
                ],
                [
                    'category_id' => $catModel->id,
                    'description' => $prod['description'],
                    'price' => $prod['price'],
                    'stock_qty' => $prod['stock_qty'],
                    'material' => $prod['material'],
                    'handmade_time' => $prod['handmade_time'],
                    'status' => 'active',
                ]
            );

            foreach ($prod['images'] as $imgUrl) {
                ProductImage::firstOrCreate([
                    'product_id' => $productModel->id,
                    'image_url' => $imgUrl,
                ]);
            }

            // Add a review for this product by the buyer user.
            Review::firstOrCreate([
                'product_id' => $productModel->id,
                'buyer_id' => $buyer->id,
            ], [
                'rating' => 5,
                'comment' => 'Exquisite craftsmanship! Exceeded all expectations. Shipping was safe and fast. Highly recommended Sri Lankan handcraft.',
            ]);
        }
        // 6. Seed Gallery Images
        $galleryImages = [
            'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&q=80&w=600',
            'https://images.unsplash.com/photo-1590073844006-33379778ae09?auto=format&fit=crop&q=80&w=600',
            'https://images.unsplash.com/photo-1578301978018-3005759f48f7?auto=format&fit=crop&q=80&w=600',
            'https://images.unsplash.com/photo-1595814436277-9dd1e18c6543?auto=format&fit=crop&q=80&w=600',
            'https://images.unsplash.com/photo-1601614945413-5a0dc5c6ffdf?auto=format&fit=crop&q=80&w=600',
            'https://images.unsplash.com/photo-1572983794613-2287f3b8384b?auto=format&fit=crop&q=80&w=600',
        ];

        foreach ($galleryImages as $url) {
            GalleryImage::firstOrCreate([
                'image_url' => $url,
            ]);
        }
    }
}
