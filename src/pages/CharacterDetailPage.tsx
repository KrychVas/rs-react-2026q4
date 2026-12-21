import { Link, useLocation, useParams } from 'react-router';

export function CharacterDetailPage() {
  const { id } = useParams();
  const { search } = useLocation();

  return (
    <aside className="detail-pane" aria-label="Character details">
      <div className="detail-header">
        <h2>Character #{id}</h2>
        <Link to={`/${search}`} className="button-link">
          Close
        </Link>
      </div>
      <p>Character details loader and view will be added in Step 3c.</p>
    </aside>
  );
}
