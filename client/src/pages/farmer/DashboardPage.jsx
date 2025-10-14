import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getFarmerProducts } from "../../redux/slices/productSlice";
import { getMyFarmerProfile } from "../../redux/slices/farmerSlice";
import Loader from "../../components/Loader";
import {
  FaBox,
  FaPlus,
  FaRobot,
} from "react-icons/fa";
import { getCategoryName } from "../../utils/farmingCategories";

const DashboardPage = () => {
  const dispatch = useDispatch();
  const { farmerProducts, loading: productsLoading } = useSelector(
    (state) => state.products
  );
  const { user } = useSelector((state) => state.auth);
  const { loading: profileLoading } = useSelector((state) => state.farmers);

  useEffect(() => {
    dispatch(getFarmerProducts());
    dispatch(getMyFarmerProfile());
  }, [dispatch]);

  if (productsLoading || profileLoading) {
    return <Loader />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Farmer Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.name}!</p>
        </div>
        <Link
          to="/farmer/products/add"
          className="mt-4 md:mt-0 btn btn-primary flex items-center space-x-2"
        >
          <FaPlus />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="glass p-6 rounded-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Products</h3>
            <FaBox className="text-green-500 text-xl" />
          </div>
          <p className="text-3xl font-bold">{farmerProducts.length}</p>
          <Link
            to="/farmer/products"
            className="text-green-500 hover:text-green-700 text-sm mt-2 inline-block"
          >
            Manage Products
          </Link>
        </div>

        <div className="glass p-6 rounded-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">AI Assistant</h3>
            <FaRobot className="text-purple-500 text-xl" />
          </div>
          <p className="text-gray-600 text-sm mt-2">Get farming advice and support</p>
          <Link
            to="/farmer/ai-assistant"
            className="text-green-500 hover:text-green-700 text-sm mt-2 inline-block"
          >
            Ask AI
          </Link>
        </div>
      </div>

      {/* Product Stats */}
      <div className="glass p-6 rounded-xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Product Statistics</h2>
          <Link
            to="/farmer/products"
            className="text-green-500 hover:text-green-700"
          >
            Manage Inventory
          </Link>
        </div>

        {farmerProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3">Product</th>
                  <th className="text-center py-3">Category</th>
                  <th className="text-center py-3">Price</th>
                  <th className="text-center py-3">Stock</th>
                  <th className="text-right py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {farmerProducts.slice(0, 5).map((product) => (
                  <tr key={product._id} className="border-b border-gray-200">
                    <td className="py-3">
                      <Link
                        to={`/farmer/products/edit/${product._id}`}
                        className="text-green-500 hover:text-green-700"
                      >
                        {product.name}
                      </Link>
                    </td>
                    <td className="text-center py-3">
                      {getCategoryName(product.category?._id || product.category) || "-"}
                    </td>
                    <td className="text-center py-3">
                      ₨{product.price.toFixed(2)}
                    </td>
                    <td className="text-center py-3">{product.quantityAvailable}</td>
                    <td className="text-right py-3">
                      <Link
                        to={`/farmer/products/edit/${product._id}`}
                        className="text-blue-500 hover:text-blue-700 mr-3"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No products yet</p>
            <Link
              to="/farmer/products/add"
              className="btn btn-sm btn-outline mt-4"
            >
              Add Your First Product
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
