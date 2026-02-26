import windows from '../assets/footer-img/windows-logo.png';
import google from '../assets/footer-img/playstore.png';
import applogo from '../assets/footer-img/app-store.png';
import { faFacebook, faTwitter, faGoogle, faInstagram } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const Userfooter = () => {
  return (
    <footer className="bg-gray-100 border-t border-gray-300 py-8 mt-5">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Contact Us */}
          <div>
            <h4 className="text-gray-800 font-extrabold mb-4">Contact Us</h4>
            <ul className="space-y-2 text-gray-700 font-medium">
              <li><i className="fa fa-phone ml-2"></i> 9159147469 / 8248191147</li>
              <li><i className="fa fa-envelope ml-2"></i> customercare@Lifeneedz.com</li>
              <li><i className="fa fa-bell ml-2"></i> Feel Free to Contact Us</li>
            </ul>
          </div>
          
          {/* Our Information */}
          <div>
            <h4 className="text-gray-800 font-extrabold mb-4">Our Information</h4>
            <ul className="space-y-2 text-gray-700 font-medium">
              <li><a href="#" className="hover:text-blue-500 ml-2">About Us</a></li>
              <li><a href="#" className="hover:text-blue-500 ml-2">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-blue-500 ml-2">Terms & Conditions</a></li>
            </ul>
          </div>
          
          {/* Follow Us */}
          <div>
            <h4 className="text-gray-800 font-extrabold mb-4">Follow Us</h4>
            <div className="flex space-x-4 text-gray-600 text-4xl ml-2">
              <a href="#" className="transition duration-300 ease-in-out hover:scale-110 hover:text-blue-500">
                <FontAwesomeIcon icon={faFacebook} style={{ color: "#1877F2" }} />
              </a>
              <a href="#" className="transition duration-300 ease-in-out hover:scale-110 hover:text-blue-500">
                <FontAwesomeIcon icon={faTwitter} style={{ color: "#1DA1F2" }} />
              </a>
              <a href="#" className="transition duration-300 ease-in-out hover:scale-110 hover:text-blue-500">
                <FontAwesomeIcon icon={faGoogle} style={{ color: "#DB4437" }} />
              </a>
              <a href="#" className="transition duration-300 ease-in-out hover:scale-110 hover:text-blue-500">
                <FontAwesomeIcon icon={faInstagram} style={{ color: "#E4405F" }} />
              </a>
            </div>
          </div>
          
          {/* Download Apps */}
          <div>
            <h4 className="text-gray-800 font-extrabold mb-4">Download Apps</h4>
            <div className="flex flex-col space-y-2">
              <a href="#" className="flex items-center space-x-2 ml-2">
                <img src={windows} className="w-10 h-10 mb-2" alt="Windows Logo" />
                <span className="font-semibold text-gray-800">Download on Windows</span>
              </a>
              <a href="#" className="flex items-center space-x-2 ml-2">
                <img src={google} className="w-10 h-10 mb-2" alt="Google Playstore Logo" />
                <span className="font-semibold text-gray-800">Download on Playstore</span>
              </a>
              <a href="#" className="flex items-center space-x-2 ml-2">
                <img src={applogo} className="w-10 h-10 mb-2" alt="Apple Appstore Logo" />
                <span className="font-semibold text-gray-800">Download on Appstore</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Userfooter;