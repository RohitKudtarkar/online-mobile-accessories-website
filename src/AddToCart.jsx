import {Link} from "react-router-dom"
import { useSelector } from "react-redux";

const AddToCart = () => {
    const cartSelector=useSelector((state)=>state.cart.items)
    console.log(cartSelector.length)
    return (


        <div className="cart">
            <Link to="/cart">
            🛒
            <span className="cart-count">{cartSelector.length?cartSelector.length:0}</span>
            </Link>
        </div>

    )
}

export default AddToCart;