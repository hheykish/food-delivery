import axios from 'axios';
import { useContext, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom'
import { StoreContext } from '../../Context/StoreContext';
import './Verify.css'

const Verify = () => {
  const { url, token } = useContext(StoreContext)
  const [searchParams] = useSearchParams();
  const success = searchParams.get("success")
  const orderId = searchParams.get("orderId")

  const navigate = useNavigate();

  const verifyPayment = async () => {
    const response = await axios.post(url + "/api/order/verify", { success, orderId }, { headers: { token } });
    if (response.data.success) {
      navigate("/myorders");
    }
    else {
      navigate("/")
    }
  }

  /* eslint-disable react-hooks/exhaustive-deps -- verify once on mount */
  useEffect(() => {
    verifyPayment();
  }, [])
  /* eslint-enable react-hooks/exhaustive-deps */

  return (
    <div className='verify'>
      <div className="spinner"></div>
    </div>
  )
}

export default Verify
