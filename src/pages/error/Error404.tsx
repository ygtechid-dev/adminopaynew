import { Link } from 'react-router-dom';

// components
import { PageBreadcrumb } from '../../components';

//logo 
import logoDark from '../../assets/images/logo-dark.png'
import logoLight from '../../assets/images/logo-light.png'

const Error404 = () => {
  return (
    <>
      <PageBreadcrumb title='Error 404' />
      <div className="bg-gradient-to-r from-rose-100 to-teal-100 dark:from-gray-700 dark:via-gray-900 dark:to-black">
        <div className="h-screen w-screen flex justify-center items-center">
          <div className="flex flex-col justify-center text-center gap-6">
            <Link to="/" className="flex justify-center mx-auto">
              <img className="h-6 block dark:hidden" src={logoDark} alt="" />
              <img className="h-6 hidden dark:block" src={logoLight} alt="" />
            </Link>
            <div className="inline-block px-4 py-2 bg-yellow-100 dark:bg-yellow-900/30 border-2 border-yellow-400 dark:border-yellow-600 rounded-lg mx-auto">
              <p className="text-sm font-semibold text-yellow-700 dark:text-yellow-400 tracking-wide">
                SEDANG DALAM PENGEMBANGAN
              </p>
            </div>
            <p className="text-3xl font-semibold text-primary">404!</p>
            <h1 className="text-4xl font-bold tracking-tight dark:text-gray-100">Page not found.</h1>
            <p className="text-base text-gray-600 dark:text-gray-300">Sorry, we couldn't find the page you're looking for.</p>
            <Link to="/" className="text-base font-medium text-primary"> Go back home </Link>
          </div>
        </div>
      </div>
    </>
  )
};

export default Error404