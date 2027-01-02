import { useEffect, useState } from 'react';
import './List.css'
import { url } from '../../assets/assets'
import axios from 'axios';
import { toast } from 'react-toastify';

const List = () => {

  const [list, setList] = useState([]);
  const [query, setQuery] = useState("");

  const fetchList = async () => {
    const response = await axios.get(`${url}/api/food/list`)
    if (response.data.success) {
      setList(response.data.data);
    }
    else {
      toast.error("Error")
    }
  }

  const removeFood = async (foodId) => {
    const response = await axios.post(`${url}/api/food/remove`, {
      id: foodId
    })
    await fetchList();
    if (response.data.success) {
      toast.success(response.data.message);
    }
    else {
      toast.error("Error")
    }
  }

  useEffect(() => {
    fetchList();
  }, [])

  const shown = list.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className='list add flex-col'>
      <div className='list-head'>
        <p className='list-title'>All Foods List</p>
        <span className='list-count'>{list.length} items</span>
      </div>
      <input
        className='list-search'
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name or category…"
        aria-label="Search foods"
      />
      {shown.length === 0 ? (
        <p className='list-empty'>{list.length ? "No foods match your search." : "No foods yet. Add items from the Add Items page."}</p>
      ) : (
        <div className='list-grid'>
          {shown.map((item) => (
            <article key={item._id} className='product-card'>
              <img src={`${url}/images/` + item.image} alt={item.name} loading="lazy" />
              <div className='product-card-body'>
                <p className='product-name' title={item.name}>{item.name}</p>
                <div className='product-meta'>
                  <span className='product-category'>{item.category}</span>
                  <span className='product-price'>₹{item.price}</span>
                </div>
              </div>
              <button
                type='button'
                className='product-remove'
                onClick={() => removeFood(item._id)}
                aria-label={`Remove ${item.name}`}
                title="Remove item"
              >
                ×
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default List
