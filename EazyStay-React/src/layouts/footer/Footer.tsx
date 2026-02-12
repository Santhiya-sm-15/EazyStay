function Footer(props: any)  {

  return (
    <>
    {/* Footer */}
    <div id="footer" className="w-full bg-linear-to-r from-amber-300 to-amber-500 text-gray-900 mt-8 text-sm md:text-md lg:text-base">
        <div className="mx-auto px-2 sm:px-6 py-6 grid grid-cols-2 gap-4 sm:gap-8 justify-between">
            <div>
                <h2 className="text-2xl font-bold mb-4">{props.title}</h2>
                <p className="text-sm mb-4">Your trusted partner for hassle-free bookings and comfortable stays. Explore top facilities and discover what's near you.</p>
                <div className="flex gap-4 text-lg">
                    <a href="https://www.facebook.com" className="hover:text-blue-700"><i className="fa-brands fa-facebook"></i></a>
                    <a href="https://www.instagram.com" className="hover:text-pink-600"><i className="fa-brands fa-instagram"></i></a>
                    <a href="https://www.whatsapp.com" className="hover:text-green-600"><i className="fa-brands fa-whatsapp"></i></a>
                    <a href="mailto:eazystay@gmail.com" className="hover:text-red-600"><i className="fa fa-envelope"></i></a>
                </div>
            </div>
            <div className="flex flex-row gap-2 sm:gap-16 justify-end sm:mr-16">
                {/* Quick Links */}
                <div>
                    <h3 className="text-md lg:text-lg font-semibold mb-2">Quick Links</h3>
                    <ul className="space-y-2 text-xs lg:text-sm">
                        <li><a href="#about" className="hover:underline">About Us</a></li>
                        <li><a href="#facilities" className="hover:underline">Facilities</a></li>
                        <li><a href="#whatnearus" className="hover:underline">What's Near Us</a></li>
                        <li><a href="#contact" className="hover:underline">Contact Us</a></li>
                    </ul>
                </div>
                {/* Support */}
                <div>
                    <h3 className="text-md lg:text-lg font-semibold mb-2">Support</h3>
                    <ul className="space-y-2 text-xs lg:text-sm">
                        <li><span className="cursor-pointer hover:underline">Terms & Conditions</span></li>
                        <li><span className="cursor-pointer hover:underline">Cancellation Policy</span></li>
                        <li><a href="#faq" className="hover:underline">FAQs</a></li>
                        <li><a href="#support" className="hover:underline">Help & Support</a></li>
                    </ul>
                </div>
            </div>
        </div>
        <div className="border-t border-amber-400 mt-2 py-4 px-6 flex flex-col sm:flex-row justify-center items-center text-sm">
            <div>&copy; 2025 {props.title} | All Rights Reserved</div>
        </div>
    </div>
    </>
  );
}

export default Footer