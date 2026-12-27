# নতুন ভার্সনের নিয়ম

এই প্রজেক্টের মালিক চান, প্রতিটি পরিবর্তন নতুন ভার্সন নম্বর দিয়ে এই repository-তে push করা হোক।

নম্বর `vMAJOR.MINOR.PATCH`: ভুল ঠিক করলে PATCH, নতুন সুবিধা যোগ হলে MINOR, পুরো নকশা বা কাজের ধরন বদলালে MAJOR বাড়বে।

1. `VERSION`, `index.html`-এর `?v=` (সব জায়গায়) ও footer-এর নম্বর বদলান।
2. `CHANGELOG.md`-এর উপরে নতুন ভার্সনের অংশ যোগ করুন।
3. `node tests/age.test.js` চালান।
4. `vX.Y.Z: কী বদলেছে` নামে commit করে `main` push করুন।
5. একই commit থেকে `release/vX.Y.Z` branch বানিয়ে push করুন। (Claude-এর পরিবেশ থেকে tag push করা যায় না, তাই branch।)

পুরোনো `release/` branch বদলাবেন না বা মুছবেন না।
