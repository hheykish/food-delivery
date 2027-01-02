import { useContext, useMemo, useState } from 'react';
import './Menu.css'
import { StoreContext } from '../../Context/StoreContext'
import FoodItem from '../../components/FoodItem/FoodItem'

const Menu = () => {
  const { food_list, menu_list } = useContext(StoreContext);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");

  const filteredFood = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = food_list.filter((item) => {
      const matchesCategory = category === "All" || item.category === category;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [food_list, category, search, sortBy]);

  return (
    <div className='menu-page'>
      <div className='menu-page-hero'>
        <span className='section-eyebrow'>FULL MENU</span>
        <h1>Explore every dish on EatSure</h1>
        <p>Filter by cuisine, search your cravings, and order fresh meals delivered in 30 minutes.</p>
      </div>

      <div className='menu-controls'>
        <div className='menu-search-box'>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dishes, ingredients, or cuisines..."
          />
          {search && (
            <button type='button' className='menu-search-clear' onClick={() => setSearch("")}>
              &times;
            </button>
          )}
        </div>

        <select
          className='menu-sort-select'
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label='Sort dishes'
        >
          <option value="default">Sort: Recommended</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>

      <div className='menu-category-pills'>
        <button
          type='button'
          className={`menu-pill ${category === "All" ? "active" : ""}`}
          onClick={() => setCategory("All")}
        >
          All Dishes
        </button>
        {menu_list.map((item) => (
          <button
            type='button'
            key={item.menu_name}
            className={`menu-pill ${category === item.menu_name ? "active" : ""}`}
            onClick={() => setCategory(item.menu_name)}
          >
            {item.menu_name}
          </button>
        ))}
      </div>

      <div className='menu-results-meta'>
        <span>Showing <strong>{filteredFood.length}</strong> {filteredFood.length === 1 ? 'dish' : 'dishes'}</span>
        {(category !== "All" || search) && (
          <button
            type='button'
            className='menu-reset-link'
            onClick={() => { setCategory("All"); setSearch(""); setSortBy("default"); }}
          >
            Reset all filters
          </button>
        )}
      </div>

      {filteredFood.length > 0 ? (
        <div className='food-display-list'>
          {filteredFood.map((item, idx) => (
            <FoodItem
              key={item._id}
              index={idx}
              image={item.image}
              name={item.name}
              desc={item.description}
              price={item.price}
              id={item._id}
            />
          ))}
        </div>
      ) : (
        <div className='menu-empty'>
          <h3>No matching dishes found</h3>
          <p>Try a different keyword or clear your active category filter.</p>
          <button type='button' onClick={() => { setCategory("All"); setSearch(""); }}>
            View All Dishes
          </button>
        </div>
      )}
    </div>
  )
}

export default Menu
