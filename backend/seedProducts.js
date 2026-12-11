require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./model/Product');

const IMAGE_POOLS = {
  Woman: [
    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=800&q=80',
  ],
  Man: [
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&q=80',
  ],
  Teens: [
    'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80',
  ],
  Kids: [
    'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1514090458221-65bb69cf63e6?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=800&q=80',
  ],
  Home: [
    'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80',
  ],
  Beauty: [
    'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=800&q=80',
  ],
  Accessories: [
    'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
  ],
};

const CATALOG_BY_CATEGORY = {
  Woman: [
    ['Linen Wrap Midi Dress', 2499, 'Breathable European flax linen midi dress with an adjustable waist tie and side pockets. Tailored for effortless Western Wear styling.', 18, 4.8, 34],
    ['Tailored Poplin Overshirt', 1899, 'Crisp organic cotton poplin tops & shirts silhouette with dropped shoulders and matte buttons.', 22, 4.6, 21],
    ['Chanderi Embroidered Kurta Set', 3299, 'Handcrafted Ethnic Wear kurta in soft Chanderi blend with subtle tonal embroidery and relaxed straight trousers.', 12, 4.9, 48],
    ['High-Rise Wide Leg Jeans', 2199, 'Vintage-wash stretch cotton denim jeans cut in a flattering high-rise wide silhouette.', 15, 4.5, 19],
    ['Pleated Satin Slip Dress', 2799, 'Bias-cut fluid satin evening dresses staple with delicate straps and soft sheen.', 14, 4.7, 26],
    ['Ribbed Merino Knit Cardigan', 2599, 'Fine-gauge merino wool Western Wear cardigan with horn buttons and relaxed sleeves.', 11, 4.8, 17],
    ['Block-Print Cotton Anarkali', 2999, 'Artisanal Ethnic Wear flared kurta printed in botanical motifs on breathable mulmul cotton.', 16, 4.9, 39],
    ['Relaxed Linen Tie Blouse', 1599, 'Lightweight summer tops & shirts essential featuring keyhole tie neckline and gathered cuffs.', 25, 4.4, 14],
    ['Structured Double-Breasted Blazer', 4299, 'Sharp Western Wear tailored blazer crafted from smooth viscose-linen blend.', 8, 4.8, 23],
    ['Raw Hem Straight Ankle Jeans', 2099, 'Mid-rise rigid cotton jeans with authentic fading and cropped ankle finish.', 19, 4.6, 20],
    ['Tiered Cotton Poplin Sundress', 2299, 'Breezy tiered midi dresses piece with elasticated bodice and hidden side pockets.', 21, 4.7, 31],
    ['Silk Blend Festive Dupatta Kurta', 3899, 'Graceful Ethnic Wear three-piece festive set accented with zari border detailing.', 9, 4.9, 42],
    ['Crisp Mandarin Collar Tunic', 1699, 'Minimalist tops & shirts tunic designed with concealed placket and side vents.', 27, 4.5, 16],
    ['Suede Block Heel Mules', 2699, 'Soft cushioned footwear mules with sculpted 2-inch block heels for all-day poise.', 13, 4.7, 28],
    ['Woven Leather Flat Sandals', 1899, 'Hand-braided footwear flats featuring memory-foam footbed and non-slip sole.', 17, 4.6, 22],
    ['Cropped Utility Denim Jacket', 2899, 'Classic indigo Western Wear outer layer with brushed metal shank buttons.', 12, 4.7, 19],
    ['Flowy Viscose Culotte Trousers', 1799, 'Wide-leg breathable trousers with elasticated back waist for effortless office wear.', 24, 4.5, 15],
    ['Embroidered Peplum Top', 1499, 'Textured cotton tops & shirts silhouette finished with tonal eyelet embroidery.', 20, 4.6, 18],
    ['Pointed Toe Kitten Heels', 2899, 'Refined satin-finish footwear pumps ideal for formal evenings and celebrations.', 5, 4.8, 11],
    ['Draped Wrap Jersey Maxi Dress', 2699, 'Soft modal-jersey dresses piece offering flattering wrap drape and fluid movement.', 14, 4.7, 24],
  ],
  Man: [
    ['Heavyweight Supima Crew T-Shirt', 999, 'Combed Supima cotton jersey T-shirts staple with a structured ribbed neckline and relaxed everyday drape.', 35, 4.7, 62],
    ['Textured Slub Linen Shirt', 1999, 'Breathable slub-weave casual shirts staple tailored for warm-weather layering and smart-casual wear.', 20, 4.6, 28],
    ['Cropped Utility Chore Jacket', 3499, 'Structured cotton twill jackets essential with deep patch pockets, tonal stitching, and brushed metal hardware.', 9, 4.8, 17],
    ['Tapered Chino Trousers', 1799, 'Mid-weight stretch twill trousers with a clean tapered leg for effortless work-to-weekend wear.', 24, 4.4, 15],
    ['Minimalist Court Leather Sneakers', 2999, 'Clean low-top footwear crafted in supple full-grain leather with cushioned insoles and tonal rubber soles.', 14, 4.8, 41],
    ['Garment-Dyed Henley T-Shirt', 1199, 'Soft washed cotton T-shirts piece with three-button placket and curved hem.', 28, 4.5, 22],
    ['Oxford Button-Down Dress Shirt', 2199, 'Crisp brushed Oxford cotton shirts silhouette engineered for sharp office and weekend layering.', 19, 4.7, 33],
    ['Selvedge Slim Tapered Jeans', 2599, '12oz indigo stretch denim jeans offering broken-in comfort and clean fades.', 16, 4.8, 37],
    ['Relaxed Linen Drawstring Trousers', 2099, 'Airy summer trousers woven in pure linen-cotton blend with concealed waist tie.', 18, 4.6, 21],
    ['Quilted Field Bomber Jacket', 3999, 'Water-resistant matte nylon jackets outer layer with lightweight recycled insulation.', 7, 4.9, 19],
    ['Merino Fine-Knit Polo', 2299, 'Breathable merino wool knit shirts polo combining polished collar lines with tee comfort.', 15, 4.7, 25],
    ['Heavy Washed Relaxed Jeans', 2299, 'Vintage stone-wash straight denim jeans cut with roomy thigh and structured drape.', 17, 4.5, 18],
    ['Suede Chelsea Ankle Boots', 4199, 'Classic pull-on footwear boots in water-repellent suede with Goodyear-welted sole.', 6, 4.9, 29],
    ['Waffle Knit Crewneck T-Shirt', 1299, 'Textured thermal-weave T-shirts layer ideal for transitional weather.', 30, 4.6, 24],
    ['Mandarin Collar Linen Kurta Shirt', 1899, 'Relaxed band-collar shirts style crafted in breathable flax linen.', 22, 4.7, 27],
    ['Pleated Wool-Blend Trousers', 2699, 'Tailored pleated trousers with crisp crease retention and side adjusters.', 12, 4.8, 14],
    ['Lightweight Suede Trucker Jacket', 4799, 'Refined faux-suede jackets silhouette featuring snap cuffs and welt handwarmer pockets.', 4, 4.9, 13],
    ['Canvas Slip-On Espadrilles', 1599, 'Breathable summer footwear slip-ons built on braided jute midsoles and rubber outsoles.', 21, 4.4, 16],
    ['Pima Cotton Pique Polo T-Shirt', 1399, 'Breathable honeycomb pique T-shirts classic with tailored rib-knit collar.', 26, 4.6, 31],
    ['Stretch Twill Cargo Overshirt', 2499, 'Boxy utility jackets overshirt crafted in peached cotton twill.', 13, 4.7, 20],
  ],
  Teens: [
    ['Washed Boxy Pullover Hoodie', 1699, 'Soft French terry hoodies layer with a relaxed boxy fit, kangaroo pocket, and garment-dyed finish.', 16, 4.7, 29],
    ['Relaxed Straight Street Jeans', 1899, 'Utility-inspired denim jeans featuring clean seam detailing and an easy straight-leg cut.', 14, 4.5, 12],
    ['Oversized Acid-Wash Graphic Tee', 899, 'Heavyweight cotton casual tees & tops piece with dropped shoulders and vintage wash.', 32, 4.6, 40],
    ['Cropped Varsity Zip Sweatshirt', 1799, 'Retro striped-rib hoodies & layers zip-up in brushed fleece cotton.', 15, 4.7, 18],
    ['Wide-Leg Parachute Cargo Pants', 1999, 'Lightweight ripstop denim & bottoms cargo trousers with toggle cuffs and deep pockets.', 19, 4.6, 25],
    ['Colorblock Windbreaker Jacket', 2299, 'Packable water-repellent everyday layers windbreaker with breathable mesh lining.', 11, 4.8, 21],
    ['Ribbed Varsity Crop Top', 799, 'Soft stretch-rib casual tees & tops silhouette with contrast binding.', 28, 4.5, 22],
    ['Distressed Baggy Skater Jeans', 2099, 'Loose-fit washed cotton jeans built for relaxed street comfort.', 13, 4.7, 19],
    ['Tie-Dye French Terry Hoodie', 1599, 'Hand-dyed cotton-blend hoodies pullover with double-lined hood.', 17, 4.6, 15],
    ['Plaid Flannel Oversized Shirt', 1499, 'Brushed cotton check everyday layers shirt ideal worn open over tees.', 21, 4.7, 23],
    ['Retro Striped Ringer T-Shirt', 749, 'Combed cotton casual tees & tops staple with contrast collar and cuffs.', 34, 4.4, 17],
    ['Carpenter Stitch Denim Shorts', 1399, 'Mid-thigh relaxed denim & bottoms shorts with contrast utility stitching.', 22, 4.5, 14],
    ['Chunky Sole Canvas High-Tops', 2199, 'Classic lace-up sneakers footwear with cushioned collar and vulcanized sole.', 12, 4.8, 27],
    ['Sherpa Lined Denim Jacket', 2799, 'Cozy winter-ready everyday layers denim jacket with plush fleece collar.', 8, 4.9, 16],
    ['Seamed Track Jogger Pants', 1399, 'Tapered fleece denim & bottoms joggers featuring pintuck front seams.', 24, 4.6, 20],
    ['Mesh Panel Athletic Tank Top', 699, 'Breathable active casual tees & tops tank designed for studio and street.', 30, 4.5, 11],
    ['Corduroy Relaxed Bucket Hat', 649, 'Wide-wale cotton corduroy everyday layers hat with tonal stitching.', 25, 4.7, 18],
    ['Half-Zip Fleece Pullover', 1699, 'Plush micro-fleece hoodies pullover with stand collar and kangaroo zip pocket.', 14, 4.8, 22],
    ['High-Waist Mom Fit Jeans', 1799, 'Comfort-stretch denim & bottoms jeans tapered subtly toward the ankle.', 18, 4.6, 24],
    ['Canvas Messenger Crossbody Bag', 1299, 'Everyday campus everyday layers crossbody pack with padded tablet sleeve.', 16, 4.7, 19],
  ],
  Kids: [
    ['Organic Cotton Playwear Set', 1299, 'Gentle, breathable 100% organic cotton two-piece playwear set designed for all-day kids comfort.', 20, 4.9, 31],
    ['Dinosaur Print Jersey Tee & Shorts', 999, 'Playful everyday sets two-piece outfit crafted in super-soft combed cotton.', 26, 4.8, 24],
    ['Striped Chambray Dungaree Set', 1499, 'Adjustable-strap cotton playwear overalls layered over a soft white tee.', 17, 4.9, 28],
    ['Velcro Strap Cloud Kids Sneakers', 1599, 'Lightweight cushioned kids footwear sneakers with easy double hook-and-loop straps.', 19, 4.7, 22],
    ['Ruffled Seersucker Summer Dress', 1399, 'Breezy textured cotton everyday sets frock with breathable lining.', 15, 4.8, 19],
    ['Fleece Zip-Up Bear Hoodie', 1299, 'Cozy hooded playwear sweatshirt featuring soft cotton jersey lining.', 21, 4.9, 35],
    ['Elastic Waist Stretch Denim Joggers', 1199, 'Pull-on knit-denim playwear joggers built for active playground movement.', 24, 4.6, 17],
    ['Pastel Rainbow Knit Cardigan', 1399, 'Soft combed-cotton everyday sets knit layer with easy snap buttons.', 14, 4.8, 20],
    ['Waterproof Puddle Rain Boots', 1499, 'Flexible natural rubber kids footwear boots with pull handles and grip tread.', 16, 4.7, 23],
    ['Muslin Swaddle & Romper Gift Set', 1599, 'Ultra-gentle bamboo-cotton everyday sets romper paired with breathable muslin wrap.', 18, 4.9, 30],
    ['Colorblock Active Tracksuit', 1699, 'Two-piece French terry playwear jacket and joggers with ribbed cuffs.', 15, 4.7, 16],
    ['Cotton Poplin Party Shirt & Bow', 1249, 'Crisp breathable everyday sets button-down with detachable bow tie.', 13, 4.8, 14],
    ['Padded Lightweight Puffer Vest', 1499, 'Warm sleeveless playwear layering vest with smooth zip guard.', 12, 4.7, 18],
    ['Cushioned Mary Jane Flats', 1199, 'Flexible sole kids footwear flats with padded ankle collar and buckle strap.', 14, 4.6, 12],
    ['Printed Nightwear Pyjama 2-Pack', 1099, 'Snug-fit organic cotton playwear sleep sets gentle on sensitive skin.', 28, 4.9, 37],
    ['Twill Cargo Play Shorts', 849, 'Durable enzyme-washed cotton playwear shorts with soft elastic waist.', 30, 4.5, 15],
    ['Embroidered Denim Pinafore', 1449, 'Soft washed denim everyday sets pinafore dress with adjustable buttons.', 16, 4.8, 21],
    ['Slip-On Canvas Deck Shoes', 1099, 'Washable cotton canvas kids footwear shoes with flexible non-marking soles.', 22, 4.6, 19],
    ['Sun-Safe UPF Swim Rashguard Set', 1399, 'Quick-dry two-piece playwear swim set offering UPF 50+ sun protection.', 15, 4.8, 25],
    ['Quilted Cotton School Backpack', 1199, 'Lightweight washable everyday sets backpack with padded shoulder straps.', 18, 4.7, 21],
  ],
  Home: [
    ['Stoneware Matte Ceramic Vase Set', 1499, 'Hand-glazed matte ceramic dining & living decor accents bringing warm sculptural texture to shelves and tables.', 14, 4.8, 25],
    ['Belgian Washed Linen Cushion Cover', 899, 'Pre-washed natural bedding & linen cushion cover with concealed zip closure and subtle flanged edges.', 30, 4.6, 18],
    ['Handwoven Cotton Throw Blanket', 1999, 'Breathable waffle-weave bedding & linen sofa throw finished with hand-knotted fringe.', 18, 4.8, 29],
    ['Speckled Stoneware Dinnerware Set', 3299, 'Set of 4 artisan-glazed dining & ceramics dinner plates and bowls, dishwasher safe.', 10, 4.9, 32],
    ['Solid Mango Wood Serving Tray', 1299, 'Sustainably sourced living & decor rectangular platter with carved side handles.', 20, 4.7, 21],
    ['300-Thread Organic Percale Sheet Set', 3499, 'Crisp, cool-to-the-touch bedding & linen queen fitted and flat sheets with 2 pillowcases.', 12, 4.9, 41],
    ['Ribbed Amber Glass Carafe & Tumbler', 1199, 'Mouth-blown bedside dining & ceramics water carafe with nesting drinking glass.', 22, 4.7, 24],
    ['Woven Seagrass Storage Basket', 1399, 'Foldable natural fiber living & decor belly basket for throws, magazines, or planters.', 16, 4.6, 19],
    ['Beeswax & Soy Pillar Candle Trio', 999, 'Clean-burning unscented living & decor pillar candles in warm ivory tones.', 28, 4.7, 27],
    ['Tufted Cotton Bath Mat Runner', 1099, 'Plush high-absorbency bedding & linen bath rug with non-slip woven backing.', 24, 4.5, 16],
    ['Brushed Brass Table Taper Holders', 1499, 'Pair of minimalist weighted living & decor candlesticks in satin brass finish.', 15, 4.8, 22],
    ['Quilted Muslin Summer Dohar', 2499, 'Three-layer hand-quilted cotton bedding & linen lightweight blanket for warm nights.', 14, 4.9, 36],
    ['Fluted Ceramic Pour-Over Coffee Set', 1699, 'Matte stoneware dining & ceramics dripper and server crafted for slow morning coffee.', 13, 4.8, 20],
    ['Frameless Arch Brass Wall Mirror', 3799, 'Refined hallway living & decor mirror framed in slim antique-brass trim.', 6, 4.9, 14],
    ['Linen Table Runner & Napkin Set', 1599, 'Natural oatmeal dining & ceramics table linen bundle for effortless entertaining.', 19, 4.7, 23],
    ['Terracotta Indoor Planter with Stand', 1699, 'Breathable clay living & decor pot paired with a solid ash wood elevated stand.', 11, 4.8, 17],
    ['Chunky Boucle Accent Pillow', 1399, 'Textured cream boucle bedding & linen throw pillow complete with plush microfiber insert.', 20, 4.7, 26],
    ['Acacia Wood Mortar & Pestle', 999, 'Heavyweight hand-turned dining & ceramics spice grinder for fresh kitchen prep.', 25, 4.6, 18],
    ['Linen Pleated Shade Table Lamp', 2899, 'Warm ceramic base living & decor lamp casting a soft ambient bedroom glow.', 9, 4.8, 15],
    ['Woven Jute Hallway Rug', 2599, 'Durable hand-braided natural jute living & decor runner with soft cotton binding.', 12, 4.7, 21],
  ],
  Beauty: [
    ['Botanical Barrier Repair Serum', 1399, 'Lightweight skincare essentials serum formulated with niacinamide, squalane, and soothing chamomile extract.', 26, 4.8, 44],
    ['Amber & Cedarwood Eau de Parfum', 2299, 'Warm woody fragrance blending dry cedarwood, crisp bergamot, and golden amber.', 11, 4.7, 22],
    ['Gentle Oat & Ceramide Cleanser', 799, 'pH-balanced non-foaming skincare essentials gel wash that removes impurities without stripping moisture.', 34, 4.8, 39],
    ['Neroli & White Tea Body Mist', 999, 'Refreshing botanical fragrance mist crafted for light daily layering.', 28, 4.6, 25],
    ['Hyaluronic Plumping Day Cream', 1499, 'Multi-molecular hyaluronic skincare essentials moisturizer with airy whipped gel-cream texture.', 21, 4.7, 31],
    ['Cold-Pressed Rosehip Facial Oil', 1299, 'Antioxidant-rich beauty elixir restoring overnight radiance and skin suppleness.', 19, 4.8, 27],
    ['Shea & Almond Whipped Body Butter', 1099, 'Richly nourishing body care balm that melts smoothly into dry skin.', 25, 4.9, 33],
    ['Mineral Sheer Tint Sunscreen SPF 50', 1199, 'Broad-spectrum zero-white-cast skincare essentials daily UV shield.', 30, 4.7, 46],
    ['Vetiver & Sea Salt Eau de Toilette', 1999, 'Crisp coastal fragrance combining mineral sea salt, green vetiver, and sage.', 14, 4.6, 18],
    ['Peptide Firming Eye Concentrate', 1249, 'Cooling roller skincare essentials treatment targeting puffiness and fine lines.', 18, 4.5, 16],
    ['Eucalyptus & Peppermint Body Wash', 749, 'Invigorating sulfate-free body care cleanser enriched with aloe vera leaf juice.', 36, 4.7, 29],
    ['Tinted Peptide Lip Treatment Balm', 699, 'Glossy cushion-fit beauty lip care infused with shea butter and tripeptides.', 40, 4.8, 52],
    ['Kaolin Clay Detoxifying Face Mask', 949, 'Creamy mineral skincare essentials mask that refines pores without over-drying.', 22, 4.6, 20],
    ['Sandalwood & Vanilla Hair Perfume', 1199, 'Alcohol-free nourishing fragrance mist leaving hair softly scented and glossy.', 15, 4.7, 17],
    ['Bakuchiol Overnight Renewal Drops', 1699, 'Plant-derived retinol alternative skincare essentials serum for gentle evening resurfacing.', 16, 4.8, 24],
    ['Rosewater & Glycerin Facial Mist', 649, 'Soothing steam-distilled body care & face mist for instant midday hydration.', 32, 4.6, 21],
    ['Exfoliating Coffee & Coconut Scrub', 899, 'Finely milled Arabica coffee body care polish blended with cold-pressed coconut oil.', 24, 4.7, 26],
    ['Vitamin C 15% Brightening Drops', 1549, 'Stabilized L-ascorbic acid skincare essentials serum with ferulic acid.', 20, 4.8, 38],
    ['Bergamot & Fig Hand Cream Trio', 999, 'Travel-ready fast-absorbing body care hand lotions in minimalist aluminum tubes.', 27, 4.7, 19],
    ['Jasmine Sambac Solid Perfume Compact', 1399, 'Pocket-sized botanical wax fragrance crafted in a brushed brass compact.', 12, 4.8, 15],
  ],
  Accessories: [
    ['Canvas & Leather Weekend Tote', 2799, 'Heavyweight natural cotton canvas bags & totes essential reinforced with full-grain leather handles.', 10, 4.9, 37],
    ['Minimalist Leather Dress Watch', 3999, 'Brushed steel dial watches piece paired with a supple Italian leather strap. Limited stock available.', 4, 4.8, 16],
    ['Acetate Tortoiseshell Sunglasses', 1899, 'Hand-finished polarized UV400 eyewear frames in warm tortoiseshell acetate.', 18, 4.7, 28],
    ['Full-Grain Leather Slim Bifold Wallet', 1499, 'Vegetable-tanned belts & wallets cardholder featuring RFID lining and 6 card slots.', 24, 4.8, 33],
    ['Woven Braided Calfskin Belt', 1399, 'Flexible no-hole belts & wallets design finished with a brushed nickel pin buckle.', 21, 4.6, 19],
    ['Structured Pebbled Crossbody Bag', 2999, 'Compact everyday bags & totes crossbody with magnetic flap closure and adjustable strap.', 12, 4.8, 25],
    ['18k Gold-Plated Sculpted Hoop Earrings', 1199, 'Lightweight hypoallergenic brass jewelry hoops with mirror polish.', 27, 4.7, 31],
    ['Cashmere-Blend Herringbone Scarf', 2199, 'Feather-soft winter wrap woven in classic tonal herringbone pattern.', 15, 4.8, 22],
    ['Chronograph Mesh Strap Watch', 4499, 'Matte charcoal dial watches chronograph on an adjustable stainless-steel Milanese mesh band.', 7, 4.9, 20],
    ['Padded Nylon Laptop Backpack', 2599, 'Water-resistant commuter bags & totes pack fitting up to 16-inch laptops.', 14, 4.7, 29],
    ['Minimalist Titanium Frame Glasses', 2099, 'Blue-light filtering everyday optical eyewear frames with ultra-light nose pads.', 16, 4.6, 17],
    ['Double-Loop Leather Passport Holder', 1299, 'Travel-ready belts & wallets organizer holding passport, boarding pass, and 4 cards.', 22, 4.7, 18],
    ['Twill Cotton Dad Cap', 799, 'Six-panel garment-washed cotton cap with antique brass strapback clasp.', 35, 4.5, 24],
    ['Reversible Formal Leather Belt', 1699, 'Two-tone black/espresso belts & wallets dress belt with rotating gunmetal buckle.', 19, 4.8, 26],
    ['Suede Mini Bucket Shoulder Bag', 2699, 'Soft slouchy bags & totes bucket silhouette with drawstring top and inner pouch.', 11, 4.7, 21],
    ['Fine Herringbone Chain Necklace', 1299, 'Tarnish-resistant gold-vermeil everyday jewelry necklace for solo or layered styling.', 20, 4.8, 27],
    ['Hard-Shell Leather Sunglasses Case', 899, 'Microfiber-lined protective eyewear case that folds flat when empty.', 29, 4.6, 14],
    ['Canvas Washable Gym Duffle Bag', 2299, 'Spacious overnight bags & totes duffle featuring separate ventilated shoe compartment.', 13, 4.7, 23],
    ['Minimalist Matte Black Diver Watch', 4299, '100m water-resistant watches timepiece with luminous markers and sapphire crystal.', 5, 4.9, 19],
    ['Silk-Modal Printed Pocket Scarf', 999, 'Hand-rolled edge neckerchief square versatile for collar, wrist, or bag handle styling.', 25, 4.6, 15],
  ],
};

function buildProducts() {
  const all = [];
  for (const [category, items] of Object.entries(CATALOG_BY_CATEGORY)) {
    const pool = IMAGE_POOLS[category];
    items.forEach(([name, price, description, stock, ratings, numOfReviews], index) => {
      all.push({
        name,
        price,
        description,
        category,
        stock,
        imageUrl: pool[index % pool.length],
        ratings,
        numOfReviews,
      });
    });
  }
  return all;
}

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const products = buildProducts();
  let inserted = 0;

  for (const item of products) {
    const existing = await Product.findOne({ name: item.name });
    if (!existing) {
      await Product.create(item);
      inserted += 1;
    }
  }

  const byCategory = await Product.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  const total = await Product.countDocuments({});
  console.log(`Seed complete. Inserted: ${inserted}, Total products in DB: ${total}`);
  console.log('Counts by category:', JSON.stringify(byCategory));
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
