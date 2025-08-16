import { useEffect, useMemo, useState } from 'react';
import api from '../utils/api';

const CATEGORIES = ['all','general','technology','sports','business','health','science','entertainment'];

const Tab = ({ id, active, onClick, children }) => (
  <button
    className={`btn me-2 ${active ? 'btn-primary' : 'btn-outline-primary'}`}
    onClick={() => onClick(id)}
    type="button"
  >
    {children}
  </button>
);

const NewsFeed = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('headlines'); // 'headlines' | 'latest' | 'all'
  const [category, setCategory] = useState('all');
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [error, setError] = useState('');

  const disabledDateFilters = tab === 'headlines';

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      let url = '/news/headlines';
      const params = new URLSearchParams();
      if (tab === 'latest') {
        url = '/news/latest';
      } else if (tab === 'all') {
        url = '/news/all';
      }
      if (q) params.set('q', q);
      if (category && category !== 'all') {
        if (tab === 'all') {
          params.set('categories', category);
        } else {
          params.set('category', category);
        }
      }
      if (!disabledDateFilters) {
        if (from) params.set('from', new Date(from).toISOString());
        if (to) params.set('to', new Date(to).toISOString());
      }
      const endpoint = params.toString() ? `${url}?${params.toString()}` : url;
      const res = await api.get(endpoint);
      setArticles(res.data || []);
    } catch (err) {
      console.error('Error fetching news', err.response?.data || err.message);
      setError(err.response?.data?.message || 'Failed to fetch news');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tab]);

  const onSubmit = (e) => {
    e.preventDefault();
    fetchData();
  };

  return (
    <div className="container my-4">
      <div className="p-3 mb-3 bg-light rounded-3 shadow-sm">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-2">
            <Tab id="headlines" active={tab==='headlines'} onClick={setTab}>Headlines</Tab>
            <Tab id="latest" active={tab==='latest'} onClick={setTab}>Latest</Tab>
            <Tab id="all" active={tab==='all'} onClick={setTab}>All News</Tab>
          </div>
          <form className="d-flex flex-wrap align-items-end gap-2" onSubmit={onSubmit}>
            <div>
              <label className="form-label mb-1">Category</label>
              <select className="form-select" value={category} onChange={e=>setCategory(e.target.value)}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c[0].toUpperCase()+c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label mb-1">Search</label>
              <input className="form-control" placeholder="e.g. AI, cricket" value={q} onChange={e=>setQ(e.target.value)} />
            </div>
            <div>
              <label className="form-label mb-1">From</label>
              <input className="form-control" type="date" value={from} onChange={e=>setFrom(e.target.value)} disabled={disabledDateFilters} />
            </div>
            <div>
              <label className="form-label mb-1">To</label>
              <input className="form-control" type="date" value={to} onChange={e=>setTo(e.target.value)} disabled={disabledDateFilters} />
            </div>
            <button className="btn btn-success mt-3">Apply</button>
          </form>
        </div>
      </div>

      <div className="row">
        {loading && <p>Loading...</p>}
        {error && <div className="alert alert-danger">{error}</div>}
        {!loading && !error && articles.length === 0 && (
          <p className="text-muted">No articles found. Try a different filter.</p>
        )}
        {!loading && !error && articles.length > 0 && (
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
            {articles.map((article, idx) => (
              <div className="col" key={article.url || idx}>
                <a className="text-decoration-none text-dark" href={article.url} target="_blank" rel="noreferrer">
                  <div className="card h-100 shadow-sm border-0">
                    {article.urlToImage && (
                      <img src={article.urlToImage} className="card-img-top" alt={article.title} />
                    )}
                    <div className="card-body">
                      <h5 className="card-title">{article.title}</h5>
                      <p className="card-text">{article.description}</p>
                    </div>
                    <div className="card-footer bg-white">
                      <small className="text-muted">
                        {article.source?.name || 'Unknown source'} • {article.publishedAt ? new Date(article.publishedAt).toLocaleString() : ''}
                      </small>
                    </div>
                  </div>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NewsFeed;
