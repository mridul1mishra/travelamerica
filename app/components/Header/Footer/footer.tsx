"use client"
import React from "react";
import Link from "next/link";
import AffiliateDisclosure from "@/app/components/AffiliateDisclosure/AffiliateDisclosure";
import "./footer.css"; // optional if you want to style it


const Footer = ({ prefetch, destination }: { prefetch?: boolean; destination?: "lasvegas" }) => {
    return (
        <footer className="travel-footer">
      <AffiliateDisclosure />
  <div className="footer-top">
    <div>
      <h3>Plan Your Trip</h3>
      <ul className="vertical-list">
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc">NYC Travel Hub</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc/things-to-do">Things to Do in NYC</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc/best-areas-to-stay">Best Areas to Stay</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc/neighborhood-guide">Neighborhood Guide</Link></li>
      </ul>
    </div>
    <div>
      <h3>Solo Travel</h3>
      <ul className="vertical-list">
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc/solo-trip-to-nyc">Solo Trip to NYC Guide</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc/nyc-female-solo-travel-guide">Solo Female Travel Guide</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc/solo-itinerary">Solo Travel Itinerary</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc/food">Where to Eat Solo</Link></li>
      </ul>
    </div>
    <div>
      <h3>Group Travel</h3>
      <ul className="vertical-list">
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc/group-travel">Group Travel Tips</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc/group-travel#itinerary">Group Travel Itinerary</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc/group-travel#dining">Group Dining in NYC</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc/landmark">Top NYC Landmarks</Link></li>
      </ul>
    </div>
    <div>
      <h3>Safety &amp; Transit</h3>
      <ul className="vertical-list">
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc/nyc-safety-guide">Is NYC Safe for Travel?</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc/is-nyc-safe-at-night">Is NYC Safe at Night?</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc/nyc-subway-map">NYC Subway Map</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/destination/nyc/subway-safety-guide">Subway Safety Guide</Link></li>
      </ul>
    </div>
    <div>
      <h3>Company Info</h3>
      <ul className="vertical-list">
        <li className="link"><Link prefetch={prefetch} href="/termsandcondition">Terms of Service</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/privacy">Privacy Policy</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/about">About Us</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/contact">Contact Us</Link></li>
      </ul>
    </div>
    {destination === "lasvegas" && <div>
      <h3>Las Vegas</h3>
      <ul className="vertical-list">
        <li className="link"><Link prefetch={prefetch} href="/destination/lasvegas">Las Vegas Travel Hub</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/destination/lasvegas/strip-transportation-map">Strip Transportation Map</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/destination/lasvegas/is-lasvegas-safe-at-night">Las Vegas Night Safety</Link></li>
        <li className="link"><Link prefetch={prefetch} href="/destination/lasvegas/hotel">Las Vegas Hotels</Link></li>
      </ul>
    </div>}
  </div>
  <div className="footer-bottom">
    <p>© {new Date().getFullYear()} Travels Americas, operated by Travel Americas India Pvt. Ltd | Designed with ❤️ for explorers</p>
  </div>
</footer>
    )
};

export default Footer;
