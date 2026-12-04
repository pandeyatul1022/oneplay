import { VIDEO_CATEGORIES } from '../../../constants/categories.js';
import './CategoryPills.css';

function CategoryPills({ selectedCategory, onSelectCategory }) {
  return (
    <div className="category-pills">
      <div className="category-pills__scroll">
        {VIDEO_CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`category-pill ${selectedCategory === cat ? 'category-pill--active' : ''}`}
            onClick={() => onSelectCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>
    </div>
  );
}

export default CategoryPills;
