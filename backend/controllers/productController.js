const fs = require("fs");
const Product = require("../model/Product");
const cloudinary = require("../config/cloudinary");

const cleanupTempFile = (filePath) => {
    if (filePath && fs.existsSync(filePath)) {
        fs.unlink(filePath, () => {});
    }
};

const getProducts = async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

const getProductById = async (req, res) => {
    try {
        const foundProduct = await Product.findById(req.params.id);
        if (!foundProduct) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.json(foundProduct);
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({ message: "Product not found" });
        }
        res.status(500).json({ message: "Server error" });
    }
};

const createProduct = async (req, res) => {
    try {
        const { name, description, price, category, stock, imageUrl: bodyImageUrl } = req.body;

        if (!name || !description || price === undefined || !category || stock === undefined) {
            return res.status(400).json({ message: "All product fields are required" });
        }

        let imageUrl = bodyImageUrl ? String(bodyImageUrl).trim() : "";

        if (req.file) {
            try {
                const result = await cloudinary.uploader.upload(req.file.path);
                imageUrl = result.secure_url;
            } catch (uploadErr) {
                const reason = uploadErr?.message || uploadErr?.error?.message || "Cloudinary upload failed";
                return res.status(502).json({
                    message: `Image upload failed (${reason}). Check Cloudinary keys in backend/.env or provide an Image URL.`,
                });
            }
        }

        if (!imageUrl) {
            return res.status(400).json({ message: "Product image file or image URL is required" });
        }

        const newProduct = new Product({
            name,
            description,
            price: Number(price),
            category,
            stock: Number(stock),
            imageUrl,
        });

        const savedProduct = await newProduct.save();
        res.status(201).json(savedProduct);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    } finally {
        cleanupTempFile(req.file?.path);
    }
};

const updateProduct = async (req, res) => {
    try {
        const { name, description, price, category, stock, imageUrl: bodyImageUrl } = req.body;
        const foundProduct = await Product.findById(req.params.id);

        if (!foundProduct) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (name !== undefined) foundProduct.name = name;
        if (description !== undefined) foundProduct.description = description;
        if (price !== undefined) foundProduct.price = Number(price);
        if (category !== undefined) foundProduct.category = category;
        if (stock !== undefined) foundProduct.stock = Number(stock);
        if (bodyImageUrl !== undefined && String(bodyImageUrl).trim()) {
            foundProduct.imageUrl = String(bodyImageUrl).trim();
        }

        if (req.file) {
            try {
                const result = await cloudinary.uploader.upload(req.file.path);
                foundProduct.imageUrl = result.secure_url;
            } catch (uploadErr) {
                const reason = uploadErr?.message || uploadErr?.error?.message || "Cloudinary upload failed";
                return res.status(502).json({
                    message: `Image upload failed (${reason}). Check Cloudinary keys in backend/.env or provide an Image URL.`,
                });
            }
        }

        const updatedProduct = await foundProduct.save();
        res.json(updatedProduct);
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({ message: "Product not found" });
        }
        res.status(500).json({ message: "Server error" });
    } finally {
        cleanupTempFile(req.file?.path);
    }
};

const deleteProduct = async (req, res) => {
    try {
        const foundProduct = await Product.findById(req.params.id);
        if (!foundProduct) {
            return res.status(404).json({ message: "Product not found" });
        }
        await foundProduct.deleteOne();
        res.json({ message: "Product removed" });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({ message: "Product not found" });
        }
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
}    

