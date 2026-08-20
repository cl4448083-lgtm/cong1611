import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Placeholder image URLs (will be replaced by real uploads)
const IMG = {
  tshirtBlack: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800",
  tshirtWhite: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800",
  shirtWhite: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800",
  shirtBlue: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800",
  polo: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800",
  hoodie: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800",
  hoodieBlack: "https://images.unsplash.com/photo-1509942774463-acf339cf87d5?w=800",
  jacket: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800",
  jacketLeather: "https://images.unsplash.com/photo-1520975954732-35dd22299614?w=800",
  jeans: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=800",
  jeansBlack: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800",
  pants: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800",
  shorts: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=800",
  suit: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800",
  dress: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800",
  dressRed: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800",
  skirt: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=800",
  blazer: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800",
  sweater: "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=800",
  shoes: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800",
  shoesWhite: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800",
  bag: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800",
  bagLeather: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800",
  accessories: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800",
  watch: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800",
  hero: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920",
  hero2: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1920",
  hero3: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1920",
  model1: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800",
  model2: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800",
  model3: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800",
  model4: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800",
};

async function main() {
  console.log("🌱 Seeding database...");

  // Clean existing data
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.review.deleteMany();
  await prisma.recentlyViewed.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.collectionProduct.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.category.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.newsletter.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();
  await prisma.setting.deleteMany();

  // ===== BRANDS =====
  const brands = await Promise.all([
    prisma.brand.create({ data: { name: "Maison Noir", slug: "maison-noir", description: "Luxury fashion house" } }),
    prisma.brand.create({ data: { name: "Urban Edge", slug: "urban-edge", description: "Streetwear collection" } }),
    prisma.brand.create({ data: { name: "Atelier Luxe", slug: "atelier-luxe", description: "Premium tailoring" } }),
    prisma.brand.create({ data: { name: "Minimal Studio", slug: "minimal-studio", description: "Minimalist essentials" } }),
    prisma.brand.create({ data: { name: "Noir Athletics", slug: "noir-athletics", description: "Sport & lifestyle" } }),
  ]);

  // ===== CATEGORIES =====
  const catDefs = [
    // MEN
    { name: "T-Shirt", gender: "MEN", image: IMG.tshirtBlack },
    { name: "Shirt", gender: "MEN", image: IMG.shirtWhite },
    { name: "Polo", gender: "MEN", image: IMG.polo },
    { name: "Hoodie", gender: "MEN", image: IMG.hoodie },
    { name: "Jacket", gender: "MEN", image: IMG.jacket },
    { name: "Jeans", gender: "MEN", image: IMG.jeans },
    { name: "Pants", gender: "MEN", image: IMG.pants },
    { name: "Shorts", gender: "MEN", image: IMG.shorts },
    { name: "Suit", gender: "MEN", image: IMG.suit },
    { name: "Shoes", gender: "MEN", image: IMG.shoes },
    { name: "Bags", gender: "MEN", image: IMG.bag },
    { name: "Accessories", gender: "MEN", image: IMG.accessories },
    // WOMEN
    { name: "T-Shirt", gender: "WOMEN", image: IMG.tshirtWhite },
    { name: "Shirt", gender: "WOMEN", image: IMG.shirtBlue },
    { name: "Dress", gender: "WOMEN", image: IMG.dress },
    { name: "Skirt", gender: "WOMEN", image: IMG.skirt },
    { name: "Jeans", gender: "WOMEN", image: IMG.jeansBlack },
    { name: "Pants", gender: "WOMEN", image: IMG.pants },
    { name: "Hoodie", gender: "WOMEN", image: IMG.hoodieBlack },
    { name: "Jacket", gender: "WOMEN", image: IMG.jacketLeather },
    { name: "Blazer", gender: "WOMEN", image: IMG.blazer },
    { name: "Sweater", gender: "WOMEN", image: IMG.sweater },
    { name: "Shoes", gender: "WOMEN", image: IMG.shoesWhite },
    { name: "Bags", gender: "WOMEN", image: IMG.bagLeather },
    { name: "Accessories", gender: "WOMEN", image: IMG.watch },
  ];

  const categories = {};
  for (const c of catDefs) {
    const slug = `${c.gender.toLowerCase()}-${c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    categories[`${c.gender}_${c.name}`] = await prisma.category.create({
      data: { name: c.name, slug, gender: c.gender, image: c.image },
    });
  }

  // ===== COLLECTIONS =====
  const collections = await Promise.all([
    prisma.collection.create({
      data: {
        name: "New Season 2026",
        slug: "new-season-2026",
        description: "Khám phá bộ sưu tập mới nhất",
        bannerImage: IMG.hero,
        videoUrl: "",
      },
    }),
    prisma.collection.create({
      data: {
        name: "Urban Collection",
        slug: "urban-collection",
        description: "Phong cách đường phố hiện đại",
        bannerImage: IMG.hero2,
      },
    }),
    prisma.collection.create({
      data: {
        name: "Luxury Edition",
        slug: "luxury-edition",
        description: "Sang trọng và đẳng cấp",
        bannerImage: IMG.hero3,
      },
    }),
    prisma.collection.create({
      data: {
        name: "Essentials",
        slug: "essentials",
        description: "Những item không thể thiếu",
        bannerImage: IMG.model1,
      },
    }),
  ]);

  // ===== PRODUCTS =====
  const sizes = ["S", "M", "L", "XL", "XXL"];
  const colors = [
    { name: "Black", code: "#000000" },
    { name: "White", code: "#FFFFFF" },
    { name: "Beige", code: "#F5F5DC" },
    { name: "Blue", code: "#0000FF" },
    { name: "Red", code: "#FF0000" },
    { name: "Brown", code: "#8B4513" },
    { name: "Gray", code: "#808080" },
  ];

  const productDefs = [
    // ===== MEN =====
    {
      name: "Áo Thun Basic Đen",
      brand: "Maison Noir",
      category: "MEN_T-Shirt",
      gender: "MEN",
      price: 350000,
      salePrice: 280000,
      material: "Cotton 100%",
      origin: "Việt Nam",
      images: [IMG.tshirtBlack, IMG.model1],
      tags: ["basic", "black", "tshirt", "essential"],
      isNew: true,
      isBestSeller: true,
      description: "Áo thun basic màu đen chất liệu cotton cao cấp, form chuẩn, thoáng mát.",
      shortDescription: "Áo thun cotton cao cấp form chuẩn",
    },
    {
      name: "Áo Thun Trắng Premium",
      brand: "Minimal Studio",
      category: "MEN_T-Shirt",
      gender: "MEN",
      price: 320000,
      material: "Cotton Compact",
      origin: "Việt Nam",
      images: [IMG.tshirtWhite, IMG.model3],
      tags: ["basic", "white", "tshirt"],
      isNew: true,
      description: "Áo thun trắng premium, chất liệu cotton compact dày dặn, không xù lông.",
      shortDescription: "Áo thun trắng cao cấp",
    },
    {
      name: "Áo Sơ Mi Trắng Oxford",
      brand: "Atelier Luxe",
      category: "MEN_Shirt",
      gender: "MEN",
      price: 650000,
      salePrice: 520000,
      material: "Oxford Cotton",
      origin: "Ý",
      images: [IMG.shirtWhite, IMG.model1],
      tags: ["shirt", "white", "oxford", "formal"],
      isBestSeller: true,
      description: "Áo sơ mi trắng Oxford cổ điển, phù hợp công sở và sự kiện.",
      shortDescription: "Sơ mi Oxford trắng thanh lịch",
    },
    {
      name: "Áo Sơ Mi Xanh Denim",
      brand: "Urban Edge",
      category: "MEN_Shirt",
      gender: "MEN",
      price: 580000,
      material: "Denim",
      origin: "Việt Nam",
      images: [IMG.shirtBlue, IMG.model3],
      tags: ["shirt", "denim", "blue", "casual"],
      description: "Áo sơ mi denim xanh, phong cách casual hiện đại.",
      shortDescription: "Sơ mi denim xanh cá tính",
    },
    {
      name: "Áo Polo Đen Signature",
      brand: "Maison Noir",
      category: "MEN_Polo",
      gender: "MEN",
      price: 450000,
      salePrice: 360000,
      material: "Pique Cotton",
      origin: "Việt Nam",
      images: [IMG.polo, IMG.model1],
      tags: ["polo", "black", "signature"],
      isBestSeller: true,
      description: "Áo polo đen signature với logo thêu tinh tế.",
      shortDescription: "Polo đen cao cấp",
    },
    {
      name: "Hoodie Oversize Đen",
      brand: "Urban Edge",
      category: "MEN_Hoodie",
      gender: "MEN",
      price: 750000,
      salePrice: 600000,
      material: "Fleece 350gsm",
      origin: "Việt Nam",
      images: [IMG.hoodieBlack, IMG.hoodie],
      tags: ["hoodie", "black", "oversize", "streetwear"],
      isNew: true,
      isBestSeller: true,
      description: "Hoodie oversize đen chất liệu fleece dày dặn, phong cách streetwear.",
      shortDescription: "Hoodie oversize streetwear",
    },
    {
      name: "Hoodie Xám Essential",
      brand: "Minimal Studio",
      category: "MEN_Hoodie",
      gender: "MEN",
      price: 680000,
      material: "Fleece 300gsm",
      origin: "Việt Nam",
      images: [IMG.hoodie, IMG.model3],
      tags: ["hoodie", "gray", "essential"],
      description: "Hoodie xám essential, thiết kế tối giản.",
      shortDescription: "Hoodie xám tối giản",
    },
    {
      name: "Áo Khoác Denim Classic",
      brand: "Urban Edge",
      category: "MEN_Jacket",
      gender: "MEN",
      price: 1200000,
      salePrice: 960000,
      material: "Denim 12oz",
      origin: "Việt Nam",
      images: [IMG.jacket, IMG.model1],
      tags: ["jacket", "denim", "classic"],
      isBestSeller: true,
      description: "Áo khoác denim classic, phong cách bụi bặm.",
      shortDescription: "Khoác denim classic",
    },
    {
      name: "Áo Khoác Da Leather",
      brand: "Atelier Luxe",
      category: "MEN_Jacket",
      gender: "MEN",
      price: 3500000,
      salePrice: 2800000,
      material: "Da thật",
      origin: "Ý",
      images: [IMG.jacketLeather, IMG.model3],
      tags: ["jacket", "leather", "luxury"],
      isNew: true,
      description: "Áo khoác da thật cao cấp nhập khẩu từ Ý.",
      shortDescription: "Khoác da thật luxury",
    },
    {
      name: "Quần Jeans Slim Fit",
      brand: "Maison Noir",
      category: "MEN_Jeans",
      gender: "MEN",
      price: 850000,
      salePrice: 680000,
      material: "Denim Stretch",
      origin: "Việt Nam",
      images: [IMG.jeans, IMG.model1],
      tags: ["jeans", "slim", "denim"],
      isBestSeller: true,
      description: "Quần jeans slim fit co giãn thoải mái.",
      shortDescription: "Jeans slim fit",
    },
    {
      name: "Quần Jeans Đen Skinny",
      brand: "Urban Edge",
      category: "MEN_Jeans",
      gender: "MEN",
      price: 780000,
      material: "Denim Stretch",
      origin: "Việt Nam",
      images: [IMG.jeansBlack, IMG.model3],
      tags: ["jeans", "black", "skinny"],
      description: "Quần jeans đen skinny, phong cách hiện đại.",
      shortDescription: "Jeans đen skinny",
    },
    {
      name: "Quần Tây Slim",
      brand: "Atelier Luxe",
      category: "MEN_Pants",
      gender: "MEN",
      price: 950000,
      salePrice: 760000,
      material: "Wool Blend",
      origin: "Ý",
      images: [IMG.pants, IMG.model1],
      tags: ["pants", "slim", "formal"],
      description: "Quần tây slim phong cách công sở.",
      shortDescription: "Quần tây slim",
    },
    {
      name: "Quần Shorts Chino",
      brand: "Minimal Studio",
      category: "MEN_Shorts",
      gender: "MEN",
      price: 450000,
      material: "Cotton Chino",
      origin: "Việt Nam",
      images: [IMG.shorts, IMG.model3],
      tags: ["shorts", "chino", "summer"],
      isNew: true,
      description: "Quần shorts chino thoáng mát cho mùa hè.",
      shortDescription: "Shorts chino hè",
    },
    {
      name: "Bộ Suit Đen 2 Mảnh",
      brand: "Atelier Luxe",
      category: "MEN_Suit",
      gender: "MEN",
      price: 8500000,
      salePrice: 6800000,
      material: "Wool Super 120s",
      origin: "Ý",
      images: [IMG.suit, IMG.model1],
      tags: ["suit", "black", "formal", "luxury"],
      isBestSeller: true,
      description: "Bộ suit đen 2 mảnh cao cấp, may đo chuẩn Ý.",
      shortDescription: "Suit đen luxury",
    },
    {
      name: "Giày Sneaker Trắng",
      brand: "Noir Athletics",
      category: "MEN_Shoes",
      gender: "MEN",
      price: 1500000,
      salePrice: 1200000,
      material: "Leather + Rubber",
      origin: "Việt Nam",
      images: [IMG.shoesWhite, IMG.shoes],
      tags: ["shoes", "sneaker", "white"],
      isBestSeller: true,
      description: "Giày sneaker trắng thiết kế tối giản.",
      shortDescription: "Sneaker trắng",
    },
    {
      name: "Giày Sneaker Đen",
      brand: "Noir Athletics",
      category: "MEN_Shoes",
      gender: "MEN",
      price: 1400000,
      material: "Leather + Rubber",
      origin: "Việt Nam",
      images: [IMG.shoes, IMG.model3],
      tags: ["shoes", "sneaker", "black"],
      description: "Giày sneaker đen phong cách thể thao.",
      shortDescription: "Sneaker đen",
    },
    {
      name: "Túi Xách Da Đen",
      brand: "Atelier Luxe",
      category: "MEN_Bags",
      gender: "MEN",
      price: 2200000,
      salePrice: 1760000,
      material: "Da thật",
      origin: "Ý",
      images: [IMG.bag, IMG.model1],
      tags: ["bag", "leather", "black"],
      description: "Túi xách da đen cao cấp.",
      shortDescription: "Túi da đen",
    },
    {
      name: "Đồng Hồ Classic",
      brand: "Atelier Luxe",
      category: "MEN_Accessories",
      gender: "MEN",
      price: 4500000,
      salePrice: 3600000,
      material: "Stainless Steel",
      origin: "Thụy Sĩ",
      images: [IMG.watch, IMG.model1],
      tags: ["watch", "luxury", "accessories"],
      isNew: true,
      description: "Đồng hồ classic dây thép không gỉ.",
      shortDescription: "Đồng hồ classic",
    },
    {
      name: "Kính Mát Classic",
      brand: "Maison Noir",
      category: "MEN_Accessories",
      gender: "MEN",
      price: 850000,
      material: "Acetate",
      origin: "Ý",
      images: [IMG.accessories, IMG.model3],
      tags: ["sunglasses", "accessories"],
      description: "Kính mát classic gọng acetate.",
      shortDescription: "Kính mát classic",
    },

    // ===== WOMEN =====
    {
      name: "Áo Thun Nữ Trắng",
      brand: "Minimal Studio",
      category: "WOMEN_T-Shirt",
      gender: "WOMEN",
      price: 320000,
      salePrice: 256000,
      material: "Cotton 100%",
      origin: "Việt Nam",
      images: [IMG.tshirtWhite, IMG.model2],
      tags: ["tshirt", "white", "women"],
      isNew: true,
      description: "Áo thun nữ trắng form rộng thoải mái.",
      shortDescription: "Áo thun nữ trắng",
    },
    {
      name: "Áo Sơ Mi Nữ Xanh",
      brand: "Maison Noir",
      category: "WOMEN_Shirt",
      gender: "WOMEN",
      price: 580000,
      material: "Cotton Poplin",
      origin: "Việt Nam",
      images: [IMG.shirtBlue, IMG.model4],
      tags: ["shirt", "blue", "women"],
      description: "Áo sơ mi nữ xanh thanh lịch.",
      shortDescription: "Sơ mi nữ xanh",
    },
    {
      name: "Đầm Maxi Đen",
      brand: "Atelier Luxe",
      category: "WOMEN_Dress",
      gender: "WOMEN",
      price: 1800000,
      salePrice: 1440000,
      material: "Silk Blend",
      origin: "Ý",
      images: [IMG.dress, IMG.model2],
      tags: ["dress", "maxi", "black", "luxury"],
      isBestSeller: true,
      description: "Đầm maxi đen chất liệu lụa cao cấp.",
      shortDescription: "Đầm maxi đen lụa",
    },
    {
      name: "Đầm Đỏ Dạ Hội",
      brand: "Atelier Luxe",
      category: "WOMEN_Dress",
      gender: "WOMEN",
      price: 2500000,
      salePrice: 2000000,
      material: "Satin",
      origin: "Ý",
      images: [IMG.dressRed, IMG.model4],
      tags: ["dress", "red", "evening"],
      isNew: true,
      description: "Đầm đỏ dạ hội chất liệu satin sang trọng.",
      shortDescription: "Đầm đỏ dạ hội",
    },
    {
      name: "Chân Váy Denim",
      brand: "Urban Edge",
      category: "WOMEN_Skirt",
      gender: "WOMEN",
      price: 550000,
      material: "Denim",
      origin: "Việt Nam",
      images: [IMG.skirt, IMG.model2],
      tags: ["skirt", "denim", "women"],
      description: "Chân váy denim phong cách trẻ trung.",
      shortDescription: "Chân váy denim",
    },
    {
      name: "Quần Jeans Nữ Skinny",
      brand: "Maison Noir",
      category: "WOMEN_Jeans",
      gender: "WOMEN",
      price: 780000,
      salePrice: 624000,
      material: "Denim Stretch",
      origin: "Việt Nam",
      images: [IMG.jeansBlack, IMG.model4],
      tags: ["jeans", "skinny", "women"],
      isBestSeller: true,
      description: "Quần jeans nữ skinny co giãn.",
      shortDescription: "Jeans nữ skinny",
    },
    {
      name: "Quần Ống Rộng Nữ",
      brand: "Minimal Studio",
      category: "WOMEN_Pants",
      gender: "WOMEN",
      price: 680000,
      material: "Linen Blend",
      origin: "Việt Nam",
      images: [IMG.pants, IMG.model2],
      tags: ["pants", "wide", "women"],
      description: "Quần ống rộng nữ chất liệu linen thoáng mát.",
      shortDescription: "Quần ống rộng nữ",
    },
    {
      name: "Hoodie Nữ Oversize",
      brand: "Urban Edge",
      category: "WOMEN_Hoodie",
      gender: "WOMEN",
      price: 720000,
      salePrice: 576000,
      material: "Fleece 320gsm",
      origin: "Việt Nam",
      images: [IMG.hoodieBlack, IMG.model4],
      tags: ["hoodie", "oversize", "women"],
      isNew: true,
      description: "Hoodie nữ oversize phong cách streetwear.",
      shortDescription: "Hoodie nữ oversize",
    },
    {
      name: "Áo Khoác Da Nữ",
      brand: "Atelier Luxe",
      category: "WOMEN_Jacket",
      gender: "WOMEN",
      price: 3200000,
      salePrice: 2560000,
      material: "Da thật",
      origin: "Ý",
      images: [IMG.jacketLeather, IMG.model2],
      tags: ["jacket", "leather", "women"],
      isBestSeller: true,
      description: "Áo khoác da nữ cao cấp.",
      shortDescription: "Khoác da nữ",
    },
    {
      name: "Blazer Nữ Beige",
      brand: "Atelier Luxe",
      category: "WOMEN_Blazer",
      gender: "WOMEN",
      price: 1500000,
      salePrice: 1200000,
      material: "Wool Blend",
      origin: "Ý",
      images: [IMG.blazer, IMG.model4],
      tags: ["blazer", "beige", "women"],
      description: "Blazer nữ beige thanh lịch.",
      shortDescription: "Blazer nữ beige",
    },
    {
      name: "Sweater Nữ Xám",
      brand: "Minimal Studio",
      category: "WOMEN_Sweater",
      gender: "WOMEN",
      price: 650000,
      material: "Knit Wool",
      origin: "Việt Nam",
      images: [IMG.sweater, IMG.model2],
      tags: ["sweater", "gray", "women"],
      description: "Sweater nữ xám ấm áp.",
      shortDescription: "Sweater nữ xám",
    },
    {
      name: "Giày Cao Gót Đen",
      brand: "Atelier Luxe",
      category: "WOMEN_Shoes",
      gender: "WOMEN",
      price: 1800000,
      salePrice: 1440000,
      material: "Leather",
      origin: "Ý",
      images: [IMG.shoes, IMG.model4],
      tags: ["shoes", "heels", "black", "women"],
      isBestSeller: true,
      description: "Giày cao gót đen thanh lịch.",
      shortDescription: "Giày cao gót đen",
    },
    {
      name: "Giày Sneaker Nữ Trắng",
      brand: "Noir Athletics",
      category: "WOMEN_Shoes",
      gender: "WOMEN",
      price: 1400000,
      material: "Leather + Rubber",
      origin: "Việt Nam",
      images: [IMG.shoesWhite, IMG.model2],
      tags: ["shoes", "sneaker", "white", "women"],
      description: "Giày sneaker nữ trắng năng động.",
      shortDescription: "Sneaker nữ trắng",
    },
    {
      name: "Túi Xách Da Nâu",
      brand: "Atelier Luxe",
      category: "WOMEN_Bags",
      gender: "WOMEN",
      price: 2500000,
      salePrice: 2000000,
      material: "Da thật",
      origin: "Ý",
      images: [IMG.bagLeather, IMG.model4],
      tags: ["bag", "leather", "brown", "women"],
      isNew: true,
      description: "Túi xách da nâu cao cấp.",
      shortDescription: "Túi da nâu",
    },
    {
      name: "Vòng Cổ Vàng",
      brand: "Maison Noir",
      category: "WOMEN_Accessories",
      gender: "WOMEN",
      price: 1200000,
      salePrice: 960000,
      material: "Gold Plated",
      origin: "Ý",
      images: [IMG.accessories, IMG.model2],
      tags: ["necklace", "gold", "accessories"],
      description: "Vòng cổ vàng mạ cao cấp.",
      shortDescription: "Vòng cổ vàng",
    },
    {
      name: "Đồng Hồ Nữ Dây Vàng",
      brand: "Atelier Luxe",
      category: "WOMEN_Accessories",
      gender: "WOMEN",
      price: 3800000,
      salePrice: 3040000,
      material: "Stainless Steel",
      origin: "Thụy Sĩ",
      images: [IMG.watch, IMG.model4],
      tags: ["watch", "gold", "women"],
      description: "Đồng hồ nữ dây vàng sang trọng.",
      shortDescription: "Đồng hồ nữ vàng",
    },
  ];

  // Create products
  const createdProducts = [];
  let skuCounter = 1;
  for (const p of productDefs) {
    const brand = brands.find((b) => b.name === p.brand);
    const category = categories[p.category];

    const slug = p.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/[\s_-]+/g, "-");

    const product = await prisma.product.create({
      data: {
        name: p.name,
        slug,
        brandId: brand?.id,
        categoryId: category.id,
        collectionId: collections[Math.floor(Math.random() * collections.length)].id,
        gender: p.gender,
        description: p.description,
        shortDescription: p.shortDescription,
        price: p.price,
        salePrice: p.salePrice || null,
        sku: `MN-${String(skuCounter++).padStart(6, "0")}`,
        material: p.material,
        origin: p.origin,
        careInstructions: "Giặt máy ở chế độ nhẹ, không dùng chất tẩy mạnh",
        weight: 0.5,
        tags: JSON.stringify(p.tags || []),
        isNew: p.isNew || false,
        isBestSeller: p.isBestSeller || false,
        isPublished: true,
        isHidden: false,
        images: {
          create: p.images.map((url, i) => ({
            url,
            isPrimary: i === 0,
            sortOrder: i,
            altText: p.name,
          })),
        },
        variants: {
          create: sizes.slice(0, 4).map((size, si) => ({
            size,
            color: colors[si % colors.length].name,
            colorCode: colors[si % colors.length].code,
            sku: `MN-${String(skuCounter++).padStart(6, "0")}-${size}`,
            price: p.price,
            salePrice: p.salePrice || null,
            stock: 5 + Math.floor(Math.random() * 20),
          })),
        },
      },
      include: { images: true, variants: true },
    });

    createdProducts.push(product);
  }

  // ===== USERS =====
  const adminPassword = await bcrypt.hash("Admin123456", 10);
  const userPassword = await bcrypt.hash("Demo123456", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Admin Maison Noir",
      email: "admin@example.com",
      password: adminPassword,
      role: "ADMIN",
      phone: "0900000001",
    },
  });

  const demoUser = await prisma.user.create({
    data: {
      name: "Demo User",
      email: "demo@example.com",
      password: userPassword,
      role: "USER",
      phone: "0900000002",
      addresses: {
        create: {
          fullName: "Demo User",
          phone: "0900000002",
          address: "123 Nguyễn Huệ, Quận 1",
          province: "TP. Hồ Chí Minh",
          district: "Quận 1",
          ward: "Bến Nghé",
          isDefault: true,
        },
      },
    },
  });

  // Create cart & wishlist for demo user
  await prisma.cart.create({ data: { userId: demoUser.id } });
  await prisma.wishlist.create({ data: { userId: demoUser.id } });

  // ===== COUPONS =====
  const now = new Date();
  const endDate = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

  await Promise.all([
    prisma.coupon.create({
      data: {
        code: "WELCOME10",
        description: "Giảm 10% cho đơn hàng đầu tiên",
        type: "PERCENT",
        value: 10,
        minOrder: 300000,
        maxDiscount: 200000,
        startDate: now,
        endDate,
        usageLimit: 1000,
      },
    }),
    prisma.coupon.create({
      data: {
        code: "SALE20",
        description: "Giảm 20% cho đơn hàng từ 1 triệu",
        type: "PERCENT",
        value: 20,
        minOrder: 1000000,
        maxDiscount: 500000,
        startDate: now,
        endDate,
        usageLimit: 500,
      },
    }),
    prisma.coupon.create({
      data: {
        code: "FASHION50",
        description: "Giảm 50k cho đơn hàng từ 500k",
        type: "FIXED",
        value: 50000,
        minOrder: 500000,
        startDate: now,
        endDate,
        usageLimit: 300,
      },
    }),
  ]);

  // ===== REVIEWS =====
  const reviewTexts = [
    "Sản phẩm rất đẹp, chất liệu tốt, đúng như mô tả!",
    "Chất lượng tuyệt vời, sẽ mua tiếp lần sau.",
    "Giao hàng nhanh, đóng gói cẩn thận.",
    "Sản phẩm ok nhưng hơi nhỏ so với size.",
    "Rất hài lòng với sản phẩm và dịch vụ.",
  ];

  for (let i = 0; i < Math.min(createdProducts.length, 15); i++) {
    const product = createdProducts[i];
    await prisma.review.create({
      data: {
        userId: demoUser.id,
        productId: product.id,
        rating: 4 + (i % 2),
        title: "Đánh giá chất lượng",
        comment: reviewTexts[i % reviewTexts.length],
        isVerified: true,
        isActive: true,
      },
    });
  }

  // ===== SETTINGS =====
  await prisma.setting.createMany({
    data: [
      {
        key: "brand",
        value: JSON.stringify({
          name: "Maison Noir",
          logo: "",
          favicon: "",
          tagline: "Luxury Fashion & Style",
        }),
      },
      {
        key: "appearance",
        value: JSON.stringify({
          primaryColor: "#1a1a1a",
          accentColor: "#c9a962",
        }),
      },
      {
        key: "hero",
        value: JSON.stringify({
          videoUrl: "",
          image: IMG.hero,
          title: "DEFINE YOUR STYLE",
          subtitle: "NEW COLLECTION 2026",
        }),
      },
      {
        key: "shipping",
        value: JSON.stringify({ fee: 30000, freeShippingAbove: 1000000 }),
      },
      {
        key: "tax",
        value: JSON.stringify({ rate: 0 }),
      },
      {
        key: "contact",
        value: JSON.stringify({
          email: "hello@maisonnoir.com",
          phone: "+84 0900 000 000",
          address: "Hồ Chí Minh, Việt Nam",
        }),
      },
      {
        key: "social",
        value: JSON.stringify({
          facebook: "https://facebook.com/maisonnoir",
          instagram: "https://instagram.com/maisonnoir",
          tiktok: "https://tiktok.com/@maisonnoir",
          youtube: "https://youtube.com/@maisonnoir",
        }),
      },
    ],
  });

  // ===== NEWSLETTER =====
  await prisma.newsletter.createMany({
    data: [
      { email: "subscriber1@example.com" },
      { email: "subscriber2@example.com" },
      { email: "subscriber3@example.com" },
    ],
  });

  console.log(`✅ Seeded ${createdProducts.length} products`);
  console.log(`✅ Seeded ${brands.length} brands`);
  console.log(`✅ Seeded ${Object.keys(categories).length} categories`);
  console.log(`✅ Seeded ${collections.length} collections`);
  console.log("✅ Seeded demo accounts:");
  console.log("   👤 User:  demo@example.com / Demo123456");
  console.log("   👑 Admin: admin@example.com / Admin123456");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });