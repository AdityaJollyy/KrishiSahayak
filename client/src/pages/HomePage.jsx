import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import Loader from "../components/Loader";
import { FaLeaf, FaRobot, FaChartLine, FaUsers } from "react-icons/fa";

const HomePage = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth);

  if (loading) {
    return <Loader />;
  }

  return (
    <div>
      {/* Hero Section - Farmer-Centric */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden bg-gradient-to-b from-green-50 to-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            backgroundImage:
              "linear-gradient(rgba(0,0,0,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.02) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="relative z-10 w-full">
          <div className="max-w-2xl mx-auto text-center px-4">
            <div className="inline-block bg-green-100 text-green-800 text-xs font-semibold rounded-full px-3 py-1 mb-6 shadow-sm border border-green-200">
              <span className="uppercase tracking-wider">
                {t('homePage.badge')}
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-6 text-gray-900">
              {t('homePage.heroTitle')}
            </h1>
            <p className="text-base md:text-lg text-gray-600 mb-10">
              {t('homePage.heroDescription')}
              <br className="hidden md:block" />
              {t('homePage.heroSubDescription')}
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              {isAuthenticated && user?.role === "farmer" ? (
                <>
                  <Link
                    to="/farmer/dashboard"
                    className="btn btn-primary px-8 py-3 text-lg rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    {t('homePage.goToDashboard')}
                  </Link>
                  <Link
                    to="/farmer/ai-assistant"
                    className="btn btn-outline px-8 py-3 text-lg rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    {t('homePage.aiAssistant')}
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="btn btn-primary px-8 py-3 text-lg rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    {t('homePage.joinAsFarmer')}
                  </Link>
                  <Link
                    to="/about"
                    className="btn btn-outline px-8 py-3 text-lg rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    {t('homePage.learnMore')}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-16">
            {t('homePage.toolsToGrow')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            <div className="glass p-8 rounded-2xl text-center transition-transform duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <FaRobot className="text-green-500 text-3xl" />
              </div>
              <h3 className="text-xl font-semibold mb-4">{t('homePage.aiAssistantTitle')}</h3>
              <p className="text-gray-600">
                {t('homePage.aiAssistantDesc')}
              </p>
            </div>

            <div className="glass p-8 rounded-2xl text-center transition-transform duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <FaLeaf className="text-green-500 text-3xl" />
              </div>
              <h3 className="text-xl font-semibold mb-4">{t('homePage.productManagementTitle')}</h3>
              <p className="text-gray-600">
                {t('homePage.productManagementDesc')}
              </p>
            </div>

            <div className="glass p-8 rounded-2xl text-center transition-transform duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <FaChartLine className="text-green-500 text-3xl" />
              </div>
              <h3 className="text-xl font-semibold mb-4">{t('homePage.orderTrackingTitle')}</h3>
              <p className="text-gray-600">
                {t('homePage.orderTrackingDesc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-b from-white to-green-50">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-3xl shadow-2xl overflow-hidden">
            <div className="flex flex-col md:flex-row items-center">
              <div className="md:w-7/12 p-12">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                  {t('homePage.readyToModernize')}
                </h2>
                <p className="text-green-100 mb-8 text-lg">
                  {t('homePage.modernizeDescription')}
                </p>
                <div className="flex gap-4">
                  <Link
                    to="/register"
                    className="btn bg-white text-green-700 hover:bg-green-50 px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition duration-300"
                  >
                    {t('homePage.getStarted')}
                  </Link>
                  <Link
                    to="/about"
                    className="btn btn-outline text-white border-white hover:bg-white/10 px-8 py-3 rounded-xl shadow-lg transition duration-300"
                  >
                    {t('homePage.learnMore')}
                  </Link>
                </div>
              </div>
              <div className="md:w-5/12 p-6 md:p-0">
                <div className="bg-white/30 backdrop-blur-sm h-full w-full rounded-3xl flex items-center justify-center p-12">
                  <div className="text-center">
                    <div className="bg-green-700/40 rounded-3xl p-8 backdrop-blur-sm">
                      <FaUsers className="text-6xl text-white mx-auto mb-4" />
                      <span className="text-4xl font-bold text-white block mb-2">
                        {t('homePage.joinNow')}
                      </span>
                      <span className="text-green-50 text-lg">{t('homePage.empoweringFarmers')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
