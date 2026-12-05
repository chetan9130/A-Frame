import Link from "next/link";
import { Search } from "lucide-react";
import { homeTypes } from "./ShopByCategory";

export function HomeSearchBar() {
  return <section className="py-8 sm:py-12 bg-white">
    <div className="site-container">
      <div className="af-finder">
        <h2>Find Your Perfect Home</h2>
        <p>Choose a home type, price range, and layout to explore the catalog.</p>
        <form action="/models" className="af-finder-fields">
          <label>Home type<select name="type" defaultValue=""><option value="">All home types</option>
            {homeTypes.map(cat => <option key={cat.id} value={cat.id}>{cat.label}</option>)}
          </select></label>
          <label>Budget<select name="budget" defaultValue="">
            <option value="">Any budget</option><option value="under75">Under $75K</option>
            <option value="mid">$75K – $150K</option><option value="upper">$150K – $250K</option>
            <option value="premium">$250K+</option>
          </select></label>
          <label>Bedrooms<select name="beds" defaultValue=""><option value="">Any bedrooms</option>
            {[1,2,3,4].map(n => <option key={n} value={n}>{n}+ bedrooms</option>)}</select></label>
          <label>Bathrooms<select name="baths" defaultValue=""><option value="">Any bathrooms</option>
            {[1,2,3].map(n => <option key={n} value={n}>{n}+ bathrooms</option>)}</select></label>
          <label>Delivery location<input name="location" placeholder="ZIP code or state" maxLength={60}/></label>
          <button className="af-btn"><Search size={16}/>Search Homes</button>
        </form>
        <div className="af-popular"><strong>Popular</strong>
          {[["A-Frames","/a-frame-homes"],["Modular homes","/modular-homes"],["Cabins","/cabins"],["Under $75K","/models?budget=under75"],["3+ bedrooms","/models?beds=3"]].map(([name,href]) => <Link key={name} href={href}>{name}</Link>)}
        </div>
      </div>
    </div>
  </section>;
}
