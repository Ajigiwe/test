import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProduct, getReviews, addReview } from '../api.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function Stars({ value }) {
  return (
    <span className="stars" title={`${value} / 5`}>
      {'★'.repeat(Math.round(value))}
      <span className="stars-empty">{'★'.repeat(5 - Math.round(value))}</span>
    </span>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviewData, setReviewData] = useState({ reviews: [], average: 0, count: 0 });
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addItem } = useCart();
  const { isAuth, user } = useAuth();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    setAdded(false);
    Promise.all([getProduct(id), getReviews(id)])
      .then(([p, r]) => {
        setProduct(p);
        setReviewData(r);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const handleAdd = () => {
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setReviewError('');
    try {
      await addReview(id, { rating, comment, user_name: user ? user.name : 'Guest' });
      setComment('');
      setRating(5);
      load();
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="muted">Loading...</p>;
  if (error) return <p className="error">Error: {error}</p>;
  if (!product) return null;

  return (
    <section className="detail">
      <Link to="/" className="muted">
        &larr; Back to shop
      </Link>
      <div className="detail-grid">
        <img src={product.image} alt={product.name} />
        <div>
          <span className="tag">{product.category}</span>
          <h1>{product.name}</h1>
          <div className="rating-row">
            <Stars value={reviewData.average} />
            <span className="muted">
              {reviewData.average ? reviewData.average.toFixed(1) : 'No'} ({reviewData.count})
            </span>
          </div>
          <p className="price-lg">${Number(product.price).toFixed(2)}</p>
          <p>{product.description}</p>
          <p className="muted">In stock: {product.stock}</p>
          <div className="qty-row">
            <label>
              Qty{' '}
              <input
                type="number"
                min="1"
                max={product.stock}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              />
            </label>
            <button className="btn" onClick={handleAdd}>
              {added ? 'Added ✓' : 'Add to cart'}
            </button>
          </div>
        </div>
      </div>

      <div className="reviews">
        <h2>Reviews</h2>
        {reviewData.reviews.length === 0 && <p className="muted">Be the first to review.</p>}
        {reviewData.reviews.map((r) => (
          <div className="review" key={r.id}>
            <div className="review-head">
              <strong>{r.user_name}</strong>
              <Stars value={r.rating} />
            </div>
            <p>{r.comment}</p>
          </div>
        ))}

        <h3>Write a review</h3>
        {!isAuth && (
          <p className="muted">
            <Link to="/login">Log in</Link> to leave a review.
          </p>
        )}
        {isAuth && (
          <form onSubmit={submitReview} className="review-form">
            <label>
              Rating
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} ★
                  </option>
                ))}
              </select>
            </label>
            <textarea
              placeholder="Share your thoughts..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
            />
            {reviewError && <p className="error">{reviewError}</p>}
            <button className="btn" type="submit" disabled={submitting}>
              {submitting ? 'Posting...' : 'Submit review'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
