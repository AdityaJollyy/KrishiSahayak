import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { logout } from "../redux/slices/authSlice";
import { getFarmerOrders } from "../redux/slices/orderSlice";
import { getVerificationStatus } from "../redux/slices/verificationSlice";
import {
  FaLeaf,
  FaBars,
  FaTimes,
  FaUser,
  FaSignOutAlt,
} from "react-icons/fa";
import NotificationBell from "./NotificationBell";
import LanguageSelector from "./LanguageSelector";
import VerificationBadge from "./VerificationBadge";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { t } = useTranslation();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { farmerOrders } = useSelector((state) => state.orders);
  const { isVerified } = useSelector((state) => state.verification);

  // Auto-refresh farmer orders every 30 seconds
  useEffect(() => {
    if (isAuthenticated && user?.role === "farmer") {
      // Fetch orders on mount only
      dispatch(getFarmerOrders());
      dispatch(getVerificationStatus());
    }
  }, [dispatch, isAuthenticated, user?.role]);

  // Calculate pending orders for farmers
  const pendingOrdersCount = user?.role === "farmer"
    ? farmerOrders.filter(order =>
      order.status === "pending" ||
      (order.status === "accepted" &&
        order.deliveryDetails &&
        !order.deliveryDetails.isDateFinalized)
    ).length
    : 0;

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleProfile = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2">
            <FaLeaf className="text-green-500 text-2xl" />
            <span className="text-xl font-bold text-green-600">{t('navbar.kisaan')}</span>
          </Link>

          <div className="hidden lg:flex items-center space-x-6">

            {/* Language Selector */}
            <LanguageSelector />

            <Link
              to="/"
              className="text-gray-700 hover:text-green-500 transition-colors"
            >
              {t('navbar.home')}
            </Link>
            <Link
              to="/about"
              className="text-gray-700 hover:text-green-500 transition-colors"
            >
              {t('navbar.about')}
            </Link>

            {isAuthenticated && user?.role === "farmer" && (
              <>
                <Link to="/farmer/orders" className="relative flex items-center">
                  <span className="text-gray-700 hover:text-green-500 transition-colors font-medium">{t('navbar.orders')}</span>
                  {pendingOrdersCount > 0 && (
                    <span className="ml-1 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {pendingOrdersCount}
                    </span>
                  )}
                </Link>
                <NotificationBell />
              </>
            )}

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={toggleProfile}
                  className="flex items-center space-x-2 text-gray-700 hover:text-green-500 transition-colors focus:outline-none"
                >
                  <FaUser className="text-xl" />
                  <span className="font-medium">
                    {user?.name?.split(" ")[0]}
                  </span>
                  {user?.role === "farmer" && (
                    <VerificationBadge
                      isVerified={isVerified}
                      size="sm"
                      style="icon"
                    />
                  )}
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10">
                    {user?.role === "admin" && (
                      <Link
                        to="/admin/dashboard"
                        className="block px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-500"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        {t('navbar.adminDashboard')}
                      </Link>
                    )}

                    {user?.role === "farmer" && (
                      <>
                        <Link
                          to="/farmer/dashboard"
                          className="block px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-500"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          {t('navbar.farmerDashboard')}
                        </Link>
                        <Link
                          to="/farmer/ai-assistant"
                          className="block px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-500"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          {t('navbar.aiAssistant')}
                        </Link>
                      </>
                    )}

                    {user?.role !== "admin" && (
                      <>
                        <Link
                          to="/profile"
                          className="block px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-500"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          {t('navbar.profile')}
                        </Link>

                        {/* Orders link removed from dropdown as it's now in the navbar */}
                      </>
                    )}

                    <Link
                      to="/messages"
                      className="block px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-500"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      {t('navbar.messages')}
                    </Link>

                    <button
                      onClick={() => {
                        handleLogout();
                        setIsProfileOpen(false);
                      }}
                      className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-500"
                    >
                      <div className="flex items-center space-x-2">
                        <FaSignOutAlt />
                        <span>{t('navbar.logout')}</span>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-green-500 transition-colors"
                >
                  {t('navbar.login')}
                </Link>
                <Link
                  to="/register"
                  className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
                >
                  {t('navbar.register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <button
              onClick={toggleMenu}
              className="text-gray-700 hover:text-green-500 focus:outline-none"
            >
              {isMenuOpen ? (
                <FaTimes className="text-2xl" />
              ) : (
                <FaBars className="text-2xl" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden mt-4 pb-4">
            <div className="flex flex-col space-y-4">
              {/* Language Selector for Mobile - moved to first position */}
              <div className="py-2 border-t border-b border-gray-200">
                <LanguageSelector isMobile={true} onLanguageSelect={toggleMenu} />
              </div>
              <Link
                to="/"
                className="text-gray-700 hover:text-green-500 transition-colors"
                onClick={toggleMenu}
              >
                {t('navbar.home')}
              </Link>
              <Link
                to="/about"
                className="text-gray-700 hover:text-green-500 transition-colors"
                onClick={toggleMenu}
              >
                {t('navbar.about')}
              </Link>

              {isAuthenticated && user?.role === "farmer" && (
                <Link
                  to="/farmer/orders"
                  className="flex items-center space-x-2 text-gray-700 hover:text-green-500 transition-colors"
                  onClick={toggleMenu}
                >
                  <span>{t('navbar.orders')}</span>
                  {pendingOrdersCount > 0 && (
                    <span className="bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {pendingOrdersCount}
                    </span>
                  )}
                </Link>
              )}

              {isAuthenticated ? (
                <>
                  {user?.role === "admin" && (
                    <Link
                      to="/admin/dashboard"
                      className="text-gray-700 hover:text-green-500 transition-colors"
                      onClick={toggleMenu}
                    >
                      {t('navbar.adminDashboard')}
                    </Link>
                  )}

                  {user?.role === "farmer" && (
                    <>
                      <Link
                        to="/farmer/dashboard"
                        className="text-gray-700 hover:text-green-500 transition-colors"
                        onClick={toggleMenu}
                      >
                        {t('navbar.farmerDashboard')}
                      </Link>
                      <Link
                        to="/farmer/ai-assistant"
                        className="text-gray-700 hover:text-green-500 transition-colors"
                        onClick={toggleMenu}
                      >
                        {t('navbar.aiAssistant')}
                      </Link>
                    </>
                  )}

                  <Link
                    to="/profile"
                    className="text-gray-700 hover:text-green-500 transition-colors"
                    onClick={toggleMenu}
                  >
                    {t('navbar.profile')}
                  </Link>

                  <Link
                    to="/messages"
                    className="text-gray-700 hover:text-green-500 transition-colors"
                    onClick={toggleMenu}
                  >
                    {t('navbar.messages')}
                  </Link>

                  <button
                    onClick={() => {
                      handleLogout();
                      toggleMenu();
                    }}
                    className="flex items-center space-x-2 text-gray-700 hover:text-green-500 transition-colors text-left"
                  >
                    <FaSignOutAlt />
                    <span>{t('navbar.logout')}</span>
                  </button>
                </>
              ) : (
                <div className="flex flex-col space-y-2">
                  <Link
                    to="/login"
                    className="text-gray-700 hover:text-green-500 transition-colors"
                    onClick={toggleMenu}
                  >
                    {t('navbar.login')}
                  </Link>
                  <Link
                    to="/register"
                    className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-center"
                    onClick={toggleMenu}
                  >
                    {t('navbar.register')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
