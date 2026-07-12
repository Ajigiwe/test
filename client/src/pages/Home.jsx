import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts, getCategories } from '../api.js';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    getProducts({ search, category, sort, page, limit: 8 })
      .then((data) => {
        setProducts(data.items);
        setMeta({ total: data.total, page: data.page, pages: data.pages });
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [search, category, sort, page]);

  const resetPage = (fn) => (v) => {
    setPage(1);
    fn(v);
  };

  return (
    <section>
      <h1>Shop</h1>
      <div className="shop-layout">
        <aside className="filters">
          <h3>Categories</h3>
          <button
              className={`cat-btn ${category === '' ? 'active' : ''}`}
              onClick={() => resetPage(setCategory)('')}
            >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c}
              className={`cat-btn ${category === c ? 'active' : ''}`}
              onClick={() => resetPage(setCategory)(c)}
            >
              {c}
            </button>
          ))}
        </aside>

        <div className="shop-main">
          <div className="toolbar">
            <input
              className="search"
              placeholder="Search products..."
              value={search}
              onChange={(e) => resetPage(setSearch)(e.target.value)}
            />
            <select value={sort} onChange={(e) => resetPage(setSort)(e.target.value)}>
              <option value="">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          {loading && <p className="muted">Loading...</p>}
          {error && <p className="error">{error}</p>}
          {!loading && !products.length && <p className="muted">No products found.</p>}

          <div className="grid">
            {products.map((p) => (
              <Link to={`/product/${p.id}`} key={p.id} className="card">
                <img src={p.image} alt={p.name} loading="lazy" />
                <div className="card-body">
                  <span className="tag">{p.category}</span>
                  <h3>{p.name}</h3>
                  <p className="muted clamp">{p.description}</p>
                  <div className="price">${Number(p.price).toFixed(2)}</div>
                </div>
              </Link>
            ))}
          </div>

          {meta.pages > 1 && (
            <div className="pagination">
              <button
                className="btn-ghost"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </button>
              <span className="muted">
                Page {meta.page} / {meta.pages}
              </span>
              <button
                className="btn-ghost"
                disabled={page >= meta.pages}
                onClick={() => setPage((p) => Math.min(meta.pages, p + 1))}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
