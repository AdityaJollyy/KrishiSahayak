import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getAllUsers } from "../../redux/slices/userSlice";
import { getCategories } from "../../redux/slices/categorySlice";
import { getProducts } from "../../redux/slices/productSlice";
import Loader from "../../components/Loader";
import { FaUsers, FaList, FaBox, FaUserCheck } from "react-icons/fa6";
import { GiFarmer } from "react-icons/gi";

const DashboardPage = () => {
  const dispatch = useDispatch();

  const { users, loading: usersLoading } = useSelector((state) => state.users);
  const { categories, loading: categoriesLoading } = useSelector(
    (state) => state.categories
  );
  const { products, loading: productsLoading } = useSelector(
    (state) => state.products
  );

  useEffect(() => {
    dispatch(getAllUsers());
    dispatch(getCategories());
    dispatch(getProducts());
  }, [dispatch]);

  // Count users by role
  const userCounts = {
    total: users.length,
    farmers: users.filter((u) => u.role === "farmer").length,
    consumers: users.filter((u) => u.role === "consumer").length,
    admins: users.filter((u) => u.role === "admin").length,
  };

  if (usersLoading || categoriesLoading || productsLoading) {
    return <Loader />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="glass p-6 rounded-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Total Users</h3>
            <FaUsers className="text-blue-500 text-xl" />
          </div>
          <p className="text-3xl font-bold">
            {userCounts.total - userCounts.admins}
          </p>
          <Link
            to="/admin/users"
            className="text-green-500 hover:text-green-700 text-sm mt-2 inline-block"
          >
            Manage Users
          </Link>
        </div>

        <div className="glass p-6 rounded-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Categories</h3>
            <FaList className="text-purple-500 text-xl" />
          </div>
          <p className="text-3xl font-bold">{categories.length}</p>
          <Link
            to="/admin/categories"
            className="text-green-500 hover:text-green-700 text-sm mt-2 inline-block"
          >
            Manage Categories
          </Link>
        </div>

        <div className="glass p-6 rounded-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Total Products</h3>
            <FaBox className="text-orange-500 text-xl" />
          </div>
          <p className="text-3xl font-bold">{products.length}</p>
          <span className="text-gray-500 text-sm mt-2 inline-block">
            Listed products
          </span>
        </div>
      </div>

      <div className="glass p-6 rounded-xl mb-8">
        <h2 className="text-xl font-semibold mb-6">User Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-green-100 rounded-full">
                <GiFarmer className="text-green-500" />
              </div>
              <div>
                <p className="text-gray-500">Farmers</p>
                <p className="text-2xl font-bold">{userCounts.farmers}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-blue-100 rounded-full">
                <FaUserCheck className="text-blue-500" />
              </div>
              <div>
                <p className="text-gray-500">Consumers</p>
                <p className="text-2xl font-bold">{userCounts.consumers}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-purple-100 rounded-full">
                <FaUsers className="text-purple-500" />
              </div>
              <div>
                <p className="text-gray-500">Admins</p>
                <p className="text-2xl font-bold">{userCounts.admins}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 gap-8">
        <div className="glass p-6 rounded-xl">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Recent Products</h2>
            <Link
              to="/products"
              className="text-green-500 hover:text-green-700"
            >
              View All
            </Link>
          </div>

          {products.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3">Product</th>
                    <th className="text-left py-3">Farmer</th>
                    <th className="text-center py-3">Price</th>
                    <th className="text-right py-3">Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {products.slice(0, 5).map((product) => (
                    <tr key={product._id} className="border-b border-gray-200">
                      <td className="py-3">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-gray-100 rounded-lg overflow-hidden mr-2">
                            {product.images && product.images.length > 0 ? (
                              <img
                                src={product.images[0] || "/placeholder.svg"}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <FaBox className="text-green-500" />
                              </div>
                            )}
                          </div>
                          <Link
                            to={`/products/${product._id}`}
                            className="text-green-500 hover:text-green-700"
                          >
                            {product.name}
                          </Link>
                        </div>
                      </td>
                      <td className="py-3">{product.farmer?.name}</td>
                      <td className="text-center py-3">
                        ₨{product.price.toFixed(2)}
                      </td>
                      <td className="text-right py-3">
                        <span
                          className={`${product.quantityAvailable === 0
                            ? "text-red-500"
                            : product.quantityAvailable < 5
                              ? "text-orange-500"
                              : "text-green-500"
                            } font-medium`}
                        >
                          {product.quantityAvailable} {product.unit}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-600 text-center py-4">No products yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
