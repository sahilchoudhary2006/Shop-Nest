import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ChevronDown, ImagePlus, X } from 'lucide-react';
import { Spinner } from '../Loading';
import BackButton from '../BackButton';
import { createProduct, updateProduct } from '../../services/productService';
import { getErrorMessage } from '../../services/api';

const DEFAULT_CATEGORIES = ['Woman', 'Man', 'Teens', 'Kids', 'Home', 'Beauty', 'Accessories'];
const CUSTOM_CATEGORY_VALUE = '__custom__';

export default function ProductFormModal({
  isOpen,
  onClose,
  productToEdit,
  categories = [],
  onSaved,
}) {
  const isEditing = Boolean(productToEdit?._id);

  const categoryOptions = useMemo(() => {
    const merged = new Map();
    [...DEFAULT_CATEGORIES, ...categories, productToEdit?.category].forEach((cat) => {
      const trimmed = cat?.trim();
      if (trimmed && !merged.has(trimmed.toLowerCase())) {
        merged.set(trimmed.toLowerCase(), trimmed);
      }
    });
    return Array.from(merged.values());
  }, [categories, productToEdit]);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [useCustomCategory, setUseCustomCategory] = useState(false);
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setImageFile(null);
    setUseCustomCategory(false);
    if (productToEdit) {
      setName(productToEdit.name || '');
      setCategory(productToEdit.category || '');
      setPrice(String(productToEdit.price ?? ''));
      setStock(String(productToEdit.stock ?? ''));
      setDescription(productToEdit.description || '');
      setImageUrlInput(productToEdit.imageUrl || '');
      setPreviewUrl(productToEdit.imageUrl || '');
    } else {
      setName('');
      setCategory('');
      setPrice('');
      setStock('');
      setDescription('');
      setImageUrlInput('');
      setPreviewUrl('');
    }
  }, [isOpen, productToEdit]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }
    setError('');
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (!name.trim() || !category.trim() || !description.trim()) {
      setError('Name, category, and description are required.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Please enter a valid price.');
      return;
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setError('Stock must be a whole number (0 or greater).');
      return;
    }
    if (!isEditing && !imageFile && !imageUrlInput.trim()) {
      setError('Please upload a product image or provide an image URL.');
      return;
    }

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('category', category.trim());
    formData.append('price', String(parsedPrice));
    formData.append('stock', String(parsedStock));
    formData.append('description', description.trim());
    if (imageFile) {
      formData.append('image', imageFile);
    } else if (imageUrlInput.trim()) {
      formData.append('imageUrl', imageUrlInput.trim());
    }

    setSubmitting(true);
    try {
      const saved = isEditing
        ? await updateProduct(productToEdit._id, formData)
        : await createProduct(formData);
      onSaved(saved, isEditing);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save product.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#141413]/50 backdrop-blur-xs" onClick={onClose} />

      <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E7E4DD] bg-white p-6 shadow-xl sm:p-7">
        <div className="mb-2">
          <BackButton label="Back to Products" onClick={onClose} />
        </div>
        <div className="flex items-center justify-between border-b border-[#E7E4DD] pb-4">
          <h2 className="font-editorial text-2xl font-semibold text-[#141413]">
            {isEditing ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#5C5A55] hover:bg-[#F2EFE9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#C43C35]/30 bg-[#C43C35]/5 px-4 py-3 text-xs font-medium text-[#C43C35]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Image Upload */}
          <div>
            <label className="block text-xs font-semibold text-[#141413]">
              Product Image {isEditing ? '(optional to replace)' : '*'}
            </label>
            <label className="mt-1.5 flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-[#D5D1C8] bg-[#FAFAF8] p-4 hover:border-[#141413]">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="h-20 w-16 shrink-0 rounded-lg bg-[#F3F4F6] object-cover"
                />
              ) : (
                <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-lg bg-[#F2EFE9] text-[#5C5A55]">
                  <ImagePlus className="h-6 w-6" />
                </div>
              )}
              <div className="text-xs">
                <p className="font-semibold text-[#141413]">
                  {imageFile ? imageFile.name : 'Click to upload image'}
                </p>
                <p className="mt-0.5 text-[#8C8982]">
                  Uploaded securely via Cloudinary (PNG, JPG, WEBP)
                </p>
              </div>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>

            <div className="mt-2.5">
              <label htmlFor="prod-image-url" className="block text-[11px] font-medium text-[#5C5A55]">
                Or paste an external Image URL (optional if uploading file)
              </label>
              <input
                id="prod-image-url"
                type="url"
                value={imageUrlInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setImageUrlInput(val);
                  if (!imageFile) setPreviewUrl(val);
                }}
                placeholder="https://images.unsplash.com/..."
                className="mt-1 h-9 w-full rounded-lg border border-[#E7E4DD] bg-[#FAFAF8] px-3 text-xs text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prod-name" className="block text-xs font-semibold text-[#141413]">
                Product Name
              </label>
              <input
                id="prod-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Merino Overshirt"
                className="mt-1.5 h-10 w-full rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] px-3.5 text-sm focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-category" className="block text-xs font-semibold text-[#141413]">
                Category
              </label>
              <div className="relative mt-1.5">
                <select
                  id="prod-category"
                  required={!useCustomCategory}
                  value={useCustomCategory ? CUSTOM_CATEGORY_VALUE : category}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === CUSTOM_CATEGORY_VALUE) {
                      setUseCustomCategory(true);
                      setCategory('');
                    } else {
                      setUseCustomCategory(false);
                      setCategory(val);
                    }
                  }}
                  className="h-10 w-full appearance-none rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] pl-3.5 pr-9 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
                >
                  <option value="" disabled>
                    Select category
                  </option>
                  {categoryOptions.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value={CUSTOM_CATEGORY_VALUE}>+ Add New Category...</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8982]" />
              </div>

              {useCustomCategory && (
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Enter new category name"
                  className="mt-2 h-9 w-full rounded-lg border border-[#E7E4DD] bg-[#FAFAF8] px-3 text-xs text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
                />
              )}
            </div>

            <div>
              <label htmlFor="prod-price" className="block text-xs font-semibold text-[#141413]">
                Price (INR)
              </label>
              <input
                id="prod-price"
                type="number"
                min="0"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="1999"
                className="mt-1.5 h-10 w-full rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] px-3.5 text-sm focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-stock" className="block text-xs font-semibold text-[#141413]">
                Stock Quantity
              </label>
              <input
                id="prod-stock"
                type="number"
                min="0"
                step="1"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="25"
                className="mt-1.5 h-10 w-full rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] px-3.5 text-sm focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prod-desc" className="block text-xs font-semibold text-[#141413]">
              Description
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the material, dimensions, and key highlights..."
              className="mt-1.5 w-full rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] p-3.5 text-sm focus:border-[#141413] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-[#E7E4DD] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E7E4DD] bg-white px-5 py-2.5 text-xs font-semibold text-[#141413] hover:bg-[#F2EFE9]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#141413] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#2A2926] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Spinner size="sm" className="text-white" />
                  <span>{isEditing ? 'Updating...' : 'Creating...'}</span>
                </>
              ) : (
                <span>{isEditing ? 'Save Changes' : 'Create Product'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
