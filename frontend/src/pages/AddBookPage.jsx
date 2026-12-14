import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Fiction', 'Non-Fiction', 'Academic', 'Comics'];
const FORMATS = ['Hardcover', 'Paperback', 'E-Book'];

export default function AddBookPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Fiction');
  const [formats, setFormats] = useState(['Paperback']);
  const [availableCopies, setAvailableCopies] = useState(3);
  const [coverImage, setCoverImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function toggleFormat(fmt) {
    setFormats((prev) =>
      prev.includes(fmt) ? prev.filter((item) => item !== fmt) : [...prev, fmt]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (formats.length === 0) {
      setError('Please select at least one format.');
      return;
    }
    if (!coverImage) {
      setError('Please choose a cover image file to upload to GridFS.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('author', author.trim());
    formData.append('description', description.trim());
    formData.append('category', category);
    formData.append('formats', JSON.stringify(formats));
    formData.append('availableCopies', String(availableCopies));
    formData.append('coverImage', coverImage);

    setSubmitting(true);
    try {
      const data = await apiRequest('/api/books', {
        method: 'POST',
        body: formData,
      });
      navigate(`/books/${data.book._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) {
    return (
      <div className="form-card">
        <h1 style={{ marginTop: 0 }}>Add New Book</h1>
        <div className="alert alert-info">
          Please <Link to="/login?redirect=/add-book">log in</Link> to add a book to the catalog.
        </div>
      </div>
    );
  }

  return (
    <section className="form-card" style={{ maxWidth: 560 }}>
      <h1 style={{ marginTop: 0 }}>Add New Book</h1>
      <p className="muted">
        Upload a book cover image and add a new title to the rental catalog.
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="book-title">Title</label>
          <input
            id="book-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="book-author">Author</label>
          <input
            id="book-author"
            type="text"
            required
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="book-desc">Description</label>
          <textarea
            id="book-desc"
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="book-category">Category</label>
          <select
            id="book-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Formats</label>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {FORMATS.map((fmt) => (
              <label
                key={fmt}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 400 }}
              >
                <input
                  type="checkbox"
                  style={{ width: 'auto' }}
                  checked={formats.includes(fmt)}
                  onChange={() => toggleFormat(fmt)}
                />
                {fmt}
              </label>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="book-copies">Available Copies</label>
          <input
            id="book-copies"
            type="number"
            min={0}
            required
            value={availableCopies}
            onChange={(e) => setAvailableCopies(Number(e.target.value))}
          />
        </div>

        <div className="form-group">
          <label htmlFor="book-cover">Cover Image (JPEG, PNG, WEBP, SVG)</label>
          <input
            id="book-cover"
            type="file"
            accept="image/*"
            required
            onChange={(e) => setCoverImage(e.target.files?.[0] || null)}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Uploading...' : 'Create Book'}
        </button>
      </form>
    </section>
  );
}
