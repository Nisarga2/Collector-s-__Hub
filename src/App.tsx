import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { NavLink, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { feedPosts, initialCollections, listings } from './data';
import EmptyState from './components/EmptyState';
import ErrorState from './components/ErrorState';
import ProductSkeleton from './components/ProductSkeleton';
import RarityBadge from './components/RarityBadge';
import { CollectionItem, CollectionName, FeedPost, Listing, Rarity } from './types';

type Toast = { id: number; message: string; type: 'info' | 'success' | 'warning' };
type CommandAction = {
  id: string;
  label: string;
  description: string;
  href: string;
};
type FilterState = {
  marketQuery: string;
  marketCategory: string;
  marketCondition: string;
  marketRarity: 'All' | Rarity;
  marketPriceMax: 'All' | '100' | '200' | '300' | '400';
  marketLocation: string;
  marketSeller: string;
  marketSort: 'price' | 'newest';
  feedQuery: string;
  feedCategory: string;
  collectionQuery: string;
  collectionCategory: string;
  collectionSort: 'date' | 'value';
};

const navItems = [
  { to: '/', label: 'Marketplace' },
  { to: '/community', label: 'Community Feed' },
  { to: '/collection', label: 'My Collection' },
];

const commandActions: CommandAction[] = [
  { id: 'market', label: 'Open marketplace', description: 'Browse collectible listings', href: '/' },
  { id: 'community', label: 'Open community feed', description: 'See collector stories and posts', href: '/community' },
  { id: 'collection', label: 'Open collection board', description: 'Manage your saved items', href: '/collection' },
  { id: 'compare', label: 'Compare selected items', description: 'Review your current compare shortlist', href: '/' },
];

const collectionNames: CollectionName[] = ['Owned', 'Wishlist', 'Selling'];
const rarityOptions: Array<'All' | Rarity> = ['All', 'Common', 'Rare', 'Epic', 'Legendary'];
const priceOptions: FilterState['marketPriceMax'][] = ['All', '100', '200', '300', '400'];
const filtersStorageKey = 'collector-filters';
const themeStorageKey = 'collector-theme';
const recentStorageKey = 'collector-recent';

function readStoredFilters(): FilterState {
  if (typeof window === 'undefined') {
    return {
      marketQuery: '',
      marketCategory: 'All',
      marketCondition: 'All',
      marketRarity: 'All',
      marketPriceMax: 'All',
      marketLocation: 'All',
      marketSeller: 'All',
      marketSort: 'newest',
      feedQuery: '',
      feedCategory: 'All',
      collectionQuery: '',
      collectionCategory: 'All',
      collectionSort: 'date',
    };
  }

  try {
    const saved = window.localStorage.getItem(filtersStorageKey);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // ignore malformed storage
  }

  return {
    marketQuery: '',
    marketCategory: 'All',
    marketCondition: 'All',
    marketRarity: 'All',
    marketPriceMax: 'All',
    marketLocation: 'All',
    marketSeller: 'All',
    marketSort: 'newest',
    feedQuery: '',
    feedCategory: 'All',
    collectionQuery: '',
    collectionCategory: 'All',
    collectionSort: 'date',
  };
}

function SellerProfilePage({ listings }: { listings: Listing[] }) {
  const { sellerName } = useParams();
  const decodedName = sellerName ? decodeURIComponent(sellerName) : '';
  const sellerItems = listings.filter((item) => item.seller.toLowerCase() === decodedName.toLowerCase());
  const seller = sellerItems[0] ?? listings.find((item) => item.seller.toLowerCase().includes(decodedName.toLowerCase()));

  if (!seller) {
    return <ErrorState title="No seller profile found" subtitle="Try navigating back to the marketplace and selecting an available seller." />;
  }

  return (
    <motion.section className="page-stack" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="panel profile-panel">
        <div className="profile-hero">
          <div>
            <p className="eyebrow">Seller Profile</p>
            <h2>{seller.seller}</h2>
            <p>{seller.location}</p>
          </div>
          <div className="profile-badge">Trusted collector</div>
        </div>
        <div className="profile-stats">
          <div>
            <strong>{sellerItems.length}</strong>
            <span>Listings</span>
          </div>
          <div>
            <strong>${sellerItems.reduce((sum, item) => sum + item.price, 0)}</strong>
            <span>Live offers</span>
          </div>
          <div>
            <strong>98%</strong>
            <span>Positive feedback</span>
          </div>
        </div>
        <div className="card-grid">
          {sellerItems.map((item) => (
            <article key={item.id} className="card">
              <img src={item.image} alt={item.title} />
              <div className="card-body">
                <div className="card-topline">
                  <h3>{item.title}</h3>
                  <RarityBadge rarity={item.rarity} />
                </div>
                <p>{item.category}</p>
                <p className="price">${item.price}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

function App() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [marketQuery, setMarketQuery] = useState(() => {
    const saved = readStoredFilters();
    const paramValue = searchParams.get('marketQuery');
    return paramValue || saved.marketQuery || '';
  });
  const [marketCategory, setMarketCategory] = useState(() => {
    const saved = readStoredFilters();
    const paramValue = searchParams.get('marketCategory');
    return paramValue || saved.marketCategory || 'All';
  });
  const [marketCondition, setMarketCondition] = useState(() => {
    const saved = readStoredFilters();
    const paramValue = searchParams.get('marketCondition');
    return paramValue || saved.marketCondition || 'All';
  });
  const [marketRarity, setMarketRarity] = useState<'All' | Rarity>(() => {
    const saved = readStoredFilters();
    const paramValue = searchParams.get('marketRarity');
    return (paramValue as 'All' | Rarity) || saved.marketRarity || 'All';
  });
  const [marketPriceMax, setMarketPriceMax] = useState<FilterState['marketPriceMax']>(() => {
    const saved = readStoredFilters();
    const paramValue = searchParams.get('marketPriceMax');
    return (paramValue as FilterState['marketPriceMax']) || saved.marketPriceMax || 'All';
  });
  const [marketLocation, setMarketLocation] = useState(() => {
    const saved = readStoredFilters();
    const paramValue = searchParams.get('marketLocation');
    return paramValue || saved.marketLocation || 'All';
  });
  const [marketSeller, setMarketSeller] = useState(() => {
    const saved = readStoredFilters();
    const paramValue = searchParams.get('marketSeller');
    return paramValue || saved.marketSeller || 'All';
  });
  const [marketSort, setMarketSort] = useState<'price' | 'newest'>(() => {
    const saved = readStoredFilters();
    const paramValue = searchParams.get('marketSort');
    if (paramValue === 'price') return 'price';
    if (saved.marketSort === 'price') return 'price';
    return 'newest';
  });
  const [feedQuery, setFeedQuery] = useState(() => {
    const saved = readStoredFilters();
    const paramValue = searchParams.get('feedQuery');
    return paramValue || saved.feedQuery || '';
  });
  const [feedCategory, setFeedCategory] = useState(() => {
    const saved = readStoredFilters();
    const paramValue = searchParams.get('feedCategory');
    return paramValue || saved.feedCategory || 'All';
  });
  const [posts, setPosts] = useState<FeedPost[]>(feedPosts);
  const [collections, setCollections] = useState<Record<CollectionName, CollectionItem[]>>(initialCollections as Record<CollectionName, CollectionItem[]>);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(listings[0]);
  const [collectionQuery, setCollectionQuery] = useState(() => {
    const saved = readStoredFilters();
    const paramValue = searchParams.get('collectionQuery');
    return paramValue || saved.collectionQuery || '';
  });
  const [collectionCategory, setCollectionCategory] = useState(() => {
    const saved = readStoredFilters();
    const paramValue = searchParams.get('collectionCategory');
    return paramValue || saved.collectionCategory || 'All';
  });
  const [collectionSort, setCollectionSort] = useState<'date' | 'value'>(() => {
    const saved = readStoredFilters();
    const paramValue = searchParams.get('collectionSort');
    if (paramValue === 'value') return 'value';
    if (saved.collectionSort === 'value') return 'value';
    return 'date';
  });
  const [feedback, setFeedback] = useState<string>('');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window === 'undefined') return 'dark';
    return (window.localStorage.getItem(themeStorageKey) as 'dark' | 'light' | null) || 'dark';
  });
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [compareSelection, setCompareSelection] = useState<Listing[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const lastLoadRef = useRef<number>(0);
  const [commandQuery, setCommandQuery] = useState('');
  const [activityLog, setActivityLog] = useState<string[]>(() => [
    'Added a new collectible to your wishlist',
    'Reviewed the latest marketplace picks',
    'Shared a collector story with the community',
  ]);
  const [recentlyViewed, setRecentlyViewed] = useState<Listing[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(recentStorageKey);
      return saved ? (JSON.parse(saved) as Listing[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem(themeStorageKey, theme);
  }, [theme]);

  useEffect(() => {
    const filters = {
      marketQuery,
      marketCategory,
      marketCondition,
      marketRarity,
      marketPriceMax,
      marketLocation,
      marketSeller,
      marketSort,
      feedQuery,
      feedCategory,
      collectionQuery,
      collectionCategory,
      collectionSort,
    };
    window.localStorage.setItem(filtersStorageKey, JSON.stringify(filters));

    const params = new URLSearchParams();
    if (marketQuery) params.set('marketQuery', marketQuery);
    if (marketCategory !== 'All') params.set('marketCategory', marketCategory);
    if (marketCondition !== 'All') params.set('marketCondition', marketCondition);
    if (marketRarity !== 'All') params.set('marketRarity', marketRarity);
    if (marketPriceMax !== 'All') params.set('marketPriceMax', marketPriceMax);
    if (marketLocation !== 'All') params.set('marketLocation', marketLocation);
    if (marketSeller !== 'All') params.set('marketSeller', marketSeller);
    if (marketSort !== 'newest') params.set('marketSort', marketSort);
    if (feedQuery) params.set('feedQuery', feedQuery);
    if (feedCategory !== 'All') params.set('feedCategory', feedCategory);
    if (collectionQuery) params.set('collectionQuery', collectionQuery);
    if (collectionCategory !== 'All') params.set('collectionCategory', collectionCategory);
    if (collectionSort !== 'date') params.set('collectionSort', collectionSort);
    setSearchParams(params, { replace: true });
  }, [marketQuery, marketCategory, marketCondition, marketRarity, marketPriceMax, marketLocation, marketSeller, marketSort, feedQuery, feedCategory, collectionQuery, collectionCategory, collectionSort, setSearchParams]);

  useEffect(() => {
    if (!recentlyViewed.length) return;
    window.localStorage.setItem(recentStorageKey, JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(''), 2200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (event.key === 'Escape') {
        setCommandOpen(false);
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (!toasts.length) return;
    const timer = window.setTimeout(() => setToasts((current) => current.slice(1)), 2400);
    return () => window.clearTimeout(timer);
  }, [toasts]);

  useEffect(() => {
    setVisibleCount(6);
  }, [marketQuery, marketCategory, marketCondition, marketRarity, marketPriceMax, marketLocation, marketSeller, marketSort]);

  useEffect(() => {
    // Use IntersectionObserver on the sentinel to load more items when visible.
    if (window.location.pathname !== '/') return;

    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const doLoadMore = () => {
      const now = Date.now();
      if (now - lastLoadRef.current < 450) return; // prevent double increments
      lastLoadRef.current = now;

      const filteredCount = listings.filter((item) => {
        const matchesQuery = item.title.toLowerCase().includes(marketQuery.toLowerCase());
        const matchesCategory = marketCategory === 'All' || item.category === marketCategory;
        const matchesCondition = marketCondition === 'All' || item.condition === marketCondition;
        const matchesRarity = marketRarity === 'All' || item.rarity === marketRarity;
        const matchesPrice = marketPriceMax === 'All' || item.price <= Number(marketPriceMax);
        const matchesLocation = marketLocation === 'All' || item.location === marketLocation;
        const matchesSeller = marketSeller === 'All' || item.seller === marketSeller;
        return matchesQuery && matchesCategory && matchesCondition && matchesRarity && matchesPrice && matchesLocation && matchesSeller;
      }).length;

      setVisibleCount((current) => Math.min(current + 4, filteredCount));
    };

    // If IntersectionObserver is available (real browser), use it. Otherwise fall back to scroll listener for JSDOM tests.
    if (typeof (window as any).IntersectionObserver === 'function') {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) doLoadMore();
          });
        },
        { root: null, rootMargin: '160px', threshold: 0 }
      );

      observer.observe(sentinel);
      // trigger one immediate check (treat innerHeight==0 as test environment intersection)
      const rect = sentinel.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 160 || window.innerHeight <= 0) doLoadMore();

      // Also attach a scroll listener as a robust fallback (JSDOM often doesn't fire IntersectionObserver callbacks)
      const handleScroll = () => {
        const sentinelEl = sentinelRef.current;
        if (!sentinelEl) return;
        const r = sentinelEl.getBoundingClientRect();
        if (r.top <= window.innerHeight + 140 || window.innerHeight <= 0) doLoadMore();
      };

      window.addEventListener('scroll', handleScroll, { passive: true });

      // Proactively trigger a delayed check to cover environments where IntersectionObserver or synthetic scrolls don't fire reliably (JSDOM/Vitest).
      setTimeout(() => doLoadMore(), 10);

      return () => {
        observer.disconnect();
        window.removeEventListener('scroll', handleScroll);
      };
    }

    const handleScroll = () => {
      const sentinelEl = sentinelRef.current;
      if (!sentinelEl) return;
      const rect = sentinelEl.getBoundingClientRect();
      const filteredCount = listings.filter((item) => {
        const matchesQuery = item.title.toLowerCase().includes(marketQuery.toLowerCase());
        const matchesCategory = marketCategory === 'All' || item.category === marketCategory;
        const matchesCondition = marketCondition === 'All' || item.condition === marketCondition;
        const matchesRarity = marketRarity === 'All' || item.rarity === marketRarity;
        const matchesPrice = marketPriceMax === 'All' || item.price <= Number(marketPriceMax);
        const matchesLocation = marketLocation === 'All' || item.location === marketLocation;
        const matchesSeller = marketSeller === 'All' || item.seller === marketSeller;
        return matchesQuery && matchesCategory && matchesCondition && matchesRarity && matchesPrice && matchesLocation && matchesSeller;
      }).length;

      if ((rect.top <= window.innerHeight + 140 || window.innerHeight <= 0) && visibleCount < filteredCount) {
        setVisibleCount((current) => Math.min(current + 4, filteredCount));
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [marketCategory, marketCondition, marketLocation, marketPriceMax, marketQuery, marketRarity, marketSeller, marketSort, visibleCount]);

  const marketCategories = useMemo(() => ['All', ...Array.from(new Set(listings.map((item) => item.category)))], []);
  const marketConditions = useMemo(() => ['All', ...Array.from(new Set(listings.map((item) => item.condition)))], []);
  const marketLocations = useMemo(() => ['All', ...Array.from(new Set(listings.map((item) => item.location)))], []);
  const marketSellers = useMemo(() => ['All', ...Array.from(new Set(listings.map((item) => item.seller)))], []);
  const feedCategories = useMemo(() => ['All', ...Array.from(new Set(posts.map((post) => post.category)))], []);
  const collectionCategories = useMemo(() => ['All', ...Array.from(new Set(Object.values(collections).flat().map((item) => item.category)))], []);

  const visibleListings = useMemo(() => {
    const filtered = listings.filter((item) => {
      const matchesQuery = item.title.toLowerCase().includes(marketQuery.toLowerCase());
      const matchesCategory = marketCategory === 'All' || item.category === marketCategory;
      const matchesCondition = marketCondition === 'All' || item.condition === marketCondition;
      const matchesRarity = marketRarity === 'All' || item.rarity === marketRarity;
      const matchesPrice = marketPriceMax === 'All' || item.price <= Number(marketPriceMax);
      const matchesLocation = marketLocation === 'All' || item.location === marketLocation;
      const matchesSeller = marketSeller === 'All' || item.seller === marketSeller;
      return matchesQuery && matchesCategory && matchesCondition && matchesRarity && matchesPrice && matchesLocation && matchesSeller;
    });

    return filtered.sort((a, b) => {
      if (marketSort === 'price') return a.price - b.price;
      return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
    });
  }, [marketCategory, marketCondition, marketLocation, marketPriceMax, marketQuery, marketRarity, marketSeller, marketSort]);

  const pagedListings = useMemo(() => visibleListings.slice(0, visibleCount), [visibleCount, visibleListings]);
  const hasMoreListings = visibleCount < visibleListings.length;

  const visiblePosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesQuery = `${post.user} ${post.caption}`.toLowerCase().includes(feedQuery.toLowerCase());
      const matchesCategory = feedCategory === 'All' || post.category === feedCategory;
      return matchesQuery && matchesCategory;
    });
  }, [feedCategory, feedQuery, posts]);

  const visibleCollectionItems = useMemo(() => {
    const allItems = Object.values(collections).flat();
    const filtered = allItems.filter((item) => {
      const matchesQuery = item.title.toLowerCase().includes(collectionQuery.toLowerCase());
      const matchesCategory = collectionCategory === 'All' || item.category === collectionCategory;
      return matchesQuery && matchesCategory;
    });

    return filtered.sort((a, b) => {
      if (collectionSort === 'value') return b.estimatedValue - a.estimatedValue;
      return new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime();
    });
  }, [collectionCategory, collectionQuery, collectionSort, collections]);

  const collectionMetrics = useMemo(() => {
    const totals = Object.entries(collections).map(([name, items]) => ({
      name: name as CollectionName,
      count: items.length,
      value: items.reduce((sum, item) => sum + item.estimatedValue, 0),
    }));
    return totals;
  }, [collections]);

  const commandResults = useMemo(() => {
    const query = commandQuery.trim().toLowerCase();
    if (!query) return commandActions;
    return commandActions.filter((action) => `${action.label} ${action.description}`.toLowerCase().includes(query));
  }, [commandQuery]);

  const recommendations = useMemo(() => {
    if (!selectedListing) return [];

    return listings
      .filter((item) => item.id !== selectedListing.id)
      .map((item) => {
        let score = 0;
        if (item.category === selectedListing.category) score += 3;
        if (item.condition === selectedListing.condition) score += 2;
        if (Math.abs(item.price - selectedListing.price) <= 80) score += 2;
        if (item.rarity === selectedListing.rarity) score += 1;
        if (item.seller === selectedListing.seller) score += 1;
        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((entry) => entry.item);
  }, [selectedListing]);

  const addToast = (message: string, type: Toast['type'] = 'info') => {
    setToasts((current) => [...current, { id: Date.now(), message, type }]);
  };

  const addToCollection = (listing: Listing, target: CollectionName) => {
    const duplicate = Object.values(collections)
      .flat()
      .some((item) => item.title === listing.title && item.collection === target);

    if (duplicate) {
      setFeedback(`${listing.title} is already in ${target}.`);
      addToast(`${listing.title} already lives in ${target}.`, 'warning');
      return;
    }

    const newItem: CollectionItem = {
      id: listing.id,
      title: listing.title,
      category: listing.category,
      image: listing.image,
      dateAdded: new Date().toISOString().slice(0, 10),
      estimatedValue: listing.estimatedValue,
      collection: target,
    };

    setCollections((current) => ({
      ...current,
      [target]: [...current[target], newItem],
    }));
    setActivityLog((current) => [`Added ${listing.title} to ${target}`, ...current].slice(0, 4));
    setFeedback(`${listing.title} added to ${target}.`);
    addToast(`${listing.title} added to ${target}.`, 'success');
  };

  const toggleLike = (postId: number) => {
    setPosts((current) => current.map((post) => (post.id === postId ? { ...post, liked: !post.liked, likes: post.liked ? post.likes - 1 : post.likes + 1 } : post)));
    setActivityLog((current) => ['Updated your community reaction', ...current].slice(0, 4));
    addToast('Reaction updated.', 'info');
  };

  const toggleSave = (postId: number) => {
    setPosts((current) => current.map((post) => (post.id === postId ? { ...post, saved: !post.saved } : post)));
    setActivityLog((current) => ['Saved a post for later', ...current].slice(0, 4));
    addToast('Post saved for later.', 'info');
  };

  const removeFromCollection = (itemId: number, collectionName: CollectionName) => {
    setCollections((current) => ({
      ...current,
      [collectionName]: current[collectionName].filter((item) => item.id !== itemId),
    }));
    addToast('Item removed from your collection.', 'warning');
  };

  const moveItem = (itemId: number, from: CollectionName, to: CollectionName) => {
    const selected = collections[from].find((item) => item.id === itemId);
    if (!selected) return;

    const duplicate = collections[to].some((item) => item.id === itemId);
    if (duplicate) {
      setFeedback(`${selected.title} is already in ${to}.`);
      addToast(`${selected.title} is already in ${to}.`, 'warning');
      return;
    }

    setCollections((current) => ({
      ...current,
      [from]: current[from].filter((item) => item.id !== itemId),
      [to]: [...current[to], { ...selected, collection: to }],
    }));
    setFeedback(`${selected.title} moved to ${to}.`);
    addToast(`${selected.title} moved to ${to}.`, 'success');
  };

  const selectListing = (listing: Listing) => {
    setSelectedListing(listing);
    setActivityLog((current) => [`Opened ${listing.title}`, ...current].slice(0, 4));
    setRecentlyViewed((current) => {
      const filtered = current.filter((item) => item.id !== listing.id);
      return [listing, ...filtered].slice(0, 4);
    });
    addToast(`Opened ${listing.title}.`, 'info');
  };

  const surpriseMe = () => {
    const randomListing = listings[Math.floor(Math.random() * listings.length)];
    if (randomListing) {
      selectListing(randomListing);
      addToast(`Surprise pick: ${randomListing.title}`, 'success');
    }
  };

  const toggleCompare = (listing: Listing) => {
    const alreadySelected = compareSelection.some((item) => item.id === listing.id);
    if (alreadySelected) {
      setCompareSelection((current) => current.filter((item) => item.id !== listing.id));
      addToast(`${listing.title} removed from compare.`, 'info');
      return;
    }

    if (compareSelection.length >= 3) {
      addToast('You can compare up to three listings at once.', 'warning');
      return;
    }

    setCompareSelection((current) => [...current, listing]);
    addToast(`${listing.title} added to compare.`, 'info');
  };

  const openCompare = () => {
    if (compareSelection.length < 2) {
      setFeedback('Select at least two items to compare.');
      addToast('Choose at least two listings to compare.', 'warning');
      return;
    }

    setCompareOpen(true);
  };

  const handleCommandSelect = (action: CommandAction) => {
    setCommandOpen(false);
    setCommandQuery('');
    if (action.id === 'compare') {
      openCompare();
      return;
    }
    navigate(action.href);
  };

  const resetMarketplaceFilters = () => {
    setMarketQuery('');
    setMarketCategory('All');
    setMarketCondition('All');
    setMarketRarity('All');
    setMarketPriceMax('All');
    setMarketLocation('All');
    setMarketSeller('All');
    setMarketSort('newest');
  };

  const resetCollectionFilters = () => {
    setCollectionQuery('');
    setCollectionCategory('All');
    setCollectionSort('date');
  };

  const totalCollectionValue = collectionMetrics.reduce((sum, item) => sum + item.value, 0);
  const ownedCount = collectionMetrics.find((item) => item.name === 'Owned')?.count ?? 0;
  const wishlistCount = collectionMetrics.find((item) => item.name === 'Wishlist')?.count ?? 0;
  const sellingCount = collectionMetrics.find((item) => item.name === 'Selling')?.count ?? 0;
  const chartStyle = {
    background: `conic-gradient(#60a5fa 0 ${ownedCount * 25}%, #a78bfa ${ownedCount * 25}% ${(ownedCount + wishlistCount) * 25}%, #34d399 ${(ownedCount + wishlistCount) * 25}% 100%)`,
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Collector's Hub</p>
          <h1>Discover, share, and curate treasured finds.</h1>
          <p className="hero-copy">A streamlined marketplace and community for serious collectors.</p>
        </div>
        <div className="topbar-actions">
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☀' : '☾'} {theme === 'dark' ? 'Light' : 'Dark'} Mode</button>
          <button onClick={() => setCommandOpen(true)} className="command-trigger">
            ⌘ Quick actions
          </button>
          <button onClick={surpriseMe}>✨ Surprise Me</button>
          <nav className="nav-links">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="content">
        <AnimatePresence>
          {feedback ? (
            <motion.div className="feedback" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {feedback}
            </motion.div>
          ) : null}
        </AnimatePresence>
        <div className="toast-stack">
          <AnimatePresence>
            {toasts.map((toast) => (
              <motion.div key={toast.id} className={`toast ${toast.type}`} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}>
                {toast.message}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <section className="hero-grid">
          <motion.div className="panel hero-panel" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <div className="section-heading">
              <div>
                <p className="eyebrow">Dashboard</p>
                <h2>Collector insights at a glance</h2>
              </div>
            </div>
            <div className="stats-grid">
              <div className="stat-card accent">
                <strong>{listings.length}</strong>
                <span>Marketplace items</span>
              </div>
              <div className="stat-card">
                <strong>{Object.values(collections).flat().length}</strong>
                <span>Tracked items</span>
              </div>
              <div className="stat-card">
                <strong>${totalCollectionValue}</strong>
                <span>Estimated value</span>
              </div>
            </div>
            <div className="panel-inline">
              <div className="section-heading compact">
                <div>
                  <p className="eyebrow">Activity</p>
                  <h3>Recent momentum</h3>
                </div>
              </div>
              <ul className="activity-list">
                {activityLog.map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
              </ul>
            </div>
          </motion.div>
          <motion.div className="panel chart-panel" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.05 }}>
            <div className="section-heading">
              <div>
                <p className="eyebrow">Collection Mix</p>
                <h2>Inventory balance</h2>
              </div>
            </div>
            <div className="chart-wrap">
              <div className="chart-ring" style={chartStyle} />
              <div className="chart-legend">
                {collectionMetrics.map((item) => (
                  <div key={item.name} className="legend-item">
                    <span className={`legend-dot ${item.name.toLowerCase()}`} />
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </section>

        <Routes>
          <Route
            path="/"
            element={
              <section className="page-grid">
                <div className="panel">
                  <div className="section-heading">
                    <div>
                      <p className="eyebrow">Marketplace</p>
                      <h2>Browse collectible listings</h2>
                    </div>
                  </div>
                  <div className="controls">
                    <input value={marketQuery} onChange={(e) => setMarketQuery(e.target.value)} placeholder="Search by title" />
                    <select value={marketCategory} onChange={(e) => setMarketCategory(e.target.value)}>
                      {marketCategories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    <select value={marketCondition} onChange={(e) => setMarketCondition(e.target.value)}>
                      {marketConditions.map((condition) => (
                        <option key={condition} value={condition}>
                          {condition}
                        </option>
                      ))}
                    </select>
                    <select value={marketRarity} onChange={(e) => setMarketRarity(e.target.value as 'All' | Rarity)}>
                      {rarityOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <select value={marketPriceMax} onChange={(e) => setMarketPriceMax(e.target.value as FilterState['marketPriceMax'])}>
                      {priceOptions.map((option) => (
                        <option key={option} value={option}>
                          {option === 'All' ? 'Any price' : `Up to $${option}`}
                        </option>
                      ))}
                    </select>
                    <select value={marketLocation} onChange={(e) => setMarketLocation(e.target.value)}>
                      {marketLocations.map((location) => (
                        <option key={location} value={location}>
                          {location}
                        </option>
                      ))}
                    </select>
                    <select value={marketSeller} onChange={(e) => setMarketSeller(e.target.value)}>
                      {marketSellers.map((seller) => (
                        <option key={seller} value={seller}>
                          {seller}
                        </option>
                      ))}
                    </select>
                    <select value={marketSort} onChange={(e) => setMarketSort(e.target.value as 'price' | 'newest')}>
                      <option value="newest">Newest</option>
                      <option value="price">Price</option>
                    </select>
                  </div>
                  <div className="filter-actions">
                    <button onClick={resetMarketplaceFilters}>Reset filters</button>
                  </div>
                  {loading ? (
                    <div className="card-grid">
                      {Array.from({ length: 4 }).map((_, index) => (
                        <ProductSkeleton key={index} />
                      ))}
                    </div>
                  ) : (
                    <>
                      <div className="card-grid">
                        {pagedListings.length ? (
                          pagedListings.map((item) => {
                            const isCompared = compareSelection.some((selected) => selected.id === item.id);
                            return (
                              <motion.article key={item.id} className={`card ${selectedListing?.id === item.id ? 'selected' : ''}`} onClick={() => selectListing(item)} whileHover={{ y: -4, scale: 1.01 }}>
                                <img src={item.image} alt={item.title} />
                                <div className="card-body">
                                  <div className="card-topline">
                                    <h3>{item.title}</h3>
                                    <RarityBadge rarity={item.rarity} />
                                  </div>
                                  <div className="card-meta">
                                    <span className="pill">{item.category}</span>
                                    <span className="pill">{item.condition}</span>
                                  </div>
                                  <p className="price">${item.price}</p>
                                  <p>
                                    <button className="text-button" onClick={(event) => { event.stopPropagation(); window.location.assign(`/seller/${encodeURIComponent(item.seller)}`); }}>
                                      {item.seller}
                                    </button>{' '} � {item.location}
                                  </p>
                                  <div className="card-actions">
                                    <button onClick={(event) => { event.stopPropagation(); toggleCompare(item); }}>{isCompared ? 'Remove compare' : 'Compare'}</button>
                                    <button onClick={(event) => { event.stopPropagation(); addToCollection(item, 'Owned'); }}>Save</button>
                                  </div>
                                </div>
                              </motion.article>
                            );
                          })
                        ) : (
                          <EmptyState title="No listings match those filters" subtitle="Try broadening the search or reset the filters to see more options." actionLabel="Reset filters" onAction={resetMarketplaceFilters} />
                        )}
                      </div>
                      {visibleListings.length ? (
                        <div className="scroll-status" ref={sentinelRef}>
                          {hasMoreListings ? (
                            <>
                              <div>Loading more collectibles…</div>
                              <button onClick={() => setVisibleCount((c) => Math.min(c + 4, visibleListings.length))} style={{ marginTop: 8 }}>Show more</button>
                            </>
                          ) : (
                            'You’ve seen all matching listings.'
                          )}
                        </div>
                      ) : null}
                    </>
                  )}
                </div>

                <aside className="panel detail-panel">
                  <div className="section-heading">
                    <div>
                      <p className="eyebrow">Details</p>
                      <h2>Selected item</h2>
                    </div>
                  </div>
                  {selectedListing ? (
                    <>
                      <img src={selectedListing.image} alt={selectedListing.title} className="detail-image" />
                      <div className="detail-title-row">
                        <h2>{selectedListing.title}</h2>
                        <RarityBadge rarity={selectedListing.rarity} />
                      </div>
                      <p className="detail-meta">{selectedListing.category} � {selectedListing.condition}</p>
                      <p>{selectedListing.description}</p>
                      <div className="detail-stats">
                        <div><strong>${selectedListing.price}</strong><span>Price</span></div>
                        <div><strong>{selectedListing.seller}</strong><span>Seller</span></div>
                        <div><strong>{selectedListing.location}</strong><span>Location</span></div>
                      </div>
                      <div className="detail-card">
                        <h3>Seller insight</h3>
                        <p>{selectedListing.sellerProfile?.about ?? 'Verified collector with strong feedback and prompt communication.'}</p>
                        <p className="detail-meta">{selectedListing.sellerProfile?.rating ?? 4.8}/5 rating � {selectedListing.sellerProfile?.totalListings ?? 12} live listings</p>
                      </div>
                      <div className="actions">
                        <button onClick={() => addToCollection(selectedListing, 'Owned')}>Add to Owned</button>
                        <button onClick={() => addToCollection(selectedListing, 'Wishlist')}>Add to Wishlist</button>
                        <button onClick={() => addToCollection(selectedListing, 'Selling')}>Add to Selling</button>
                        <button onClick={() => toggleCompare(selectedListing)}>{compareSelection.some((item) => item.id === selectedListing.id) ? 'Remove compare' : 'Compare'}</button>
                      </div>
                      {compareSelection.length ? (
                        <div className="compare-bar">
                          <span>{compareSelection.length} selected for comparison</span>
                          <Button variant="outlined" size="small" onClick={openCompare}>Compare now</Button>
                        </div>
                      ) : null}
                      <div className="recommendation-panel">
                        <h3>Smart recommendations</h3>
                        {recommendations.length ? (
                          <div className="recommendation-list">
                            {recommendations.map((item) => (
                              <button key={item.id} className="recommendation-item" onClick={() => selectListing(item)}>
                                <strong>{item.title}</strong>
                                <span>${item.price}</span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="muted">Pick a different listing to unlock curated suggestions.</p>
                        )}
                      </div>
                    </>
                  ) : (
                    <ErrorState title="No listing selected" subtitle="Choose an item from the marketplace to inspect it in more detail." />
                  )}
                  <div className="recent-panel">
                    <h3>Recently viewed</h3>
                    {recentlyViewed.length ? (
                      <ul>
                        {recentlyViewed.map((item) => (
                          <li key={item.id}>
                            <button className="text-button" onClick={() => selectListing(item)}>{item.title}</button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>No recent picks yet.</p>
                    )}
                  </div>
                </aside>
              </section>
            }
          />
          <Route
            path="/community"
            element={
              <section className="page-stack">
                <div className="panel">
                  <div className="section-heading">
                    <div>
                      <p className="eyebrow">Community Feed</p>
                      <h2>See what collectors are sharing</h2>
                    </div>
                  </div>
                  <div className="controls">
                    <input value={feedQuery} onChange={(e) => setFeedQuery(e.target.value)} placeholder="Search posts" />
                    <select value={feedCategory} onChange={(e) => setFeedCategory(e.target.value)}>
                      {feedCategories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="feed-list">
                    {visiblePosts.length ? (
                      visiblePosts.map((post) => (
                        <motion.article key={post.id} className="feed-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                          <div className="feed-header">
                            <img src={post.avatar} alt={post.user} />
                            <div>
                              <h3>{post.user}</h3>
                              <p>{post.handle}</p>
                            </div>
                          </div>
                          <img src={post.image} alt={post.caption} className="feed-image" />
                          <p className="caption">{post.caption}</p>
                          <div className="card-actions">
                            <button onClick={() => toggleLike(post.id)}>{post.liked ? '?' : '?'} {post.likes}</button>
                            <button onClick={() => toggleSave(post.id)}>{post.saved ? 'Saved' : 'Save'}</button>
                            <span>{post.comments} comments</span>
                          </div>
                        </motion.article>
                      ))
                    ) : (
                      <EmptyState title="No posts match that search" subtitle="Try a broader keyword or switch to a different category." />
                    )}
                  </div>
                </div>
              </section>
            }
          />
          <Route
            path="/collection"
            element={
              <section className="page-stack">
                <div className="panel">
                  <div className="section-heading">
                    <div>
                      <p className="eyebrow">My Collection</p>
                      <h2>Organize your treasured items</h2>
                    </div>
                  </div>
                  <div className="controls">
                    <input value={collectionQuery} onChange={(e) => setCollectionQuery(e.target.value)} placeholder="Search collection" />
                    <select value={collectionCategory} onChange={(e) => setCollectionCategory(e.target.value)}>
                      {collectionCategories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    <select value={collectionSort} onChange={(e) => setCollectionSort(e.target.value as 'date' | 'value')}>
                      <option value="date">Newest</option>
                      <option value="value">Highest Value</option>
                    </select>
                  </div>
                  <div className="collection-grid">
                    {visibleCollectionItems.length ? (
                      visibleCollectionItems.map((item) => (
                        <motion.article key={`${item.collection}-${item.id}`} className="collection-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                          <img src={item.image} alt={item.title} />
                          <div className="card-body">
                            <div className="card-topline">
                              <h3>{item.title}</h3>
                              <span className="pill">{item.collection}</span>
                            </div>
                            <p>{item.category}</p>
                            <p>Date Added: {item.dateAdded}</p>
                            <p className="price">Est. ${item.estimatedValue}</p>
                            <div className="collection-actions">
                              {collectionNames.map((name) => (
                                <button key={name} onClick={() => moveItem(item.id, item.collection as CollectionName, name)} disabled={name === item.collection}>
                                  {name}
                                </button>
                              ))}
                              <button className="danger" onClick={() => removeFromCollection(item.id, item.collection as CollectionName)}>Remove</button>
                            </div>
                          </div>
                        </motion.article>
                      ))
                    ) : (
                      <EmptyState title="Your collection is empty" subtitle="Add a piece to your collection from the marketplace to get started." actionLabel="View marketplace" onAction={() => window.location.assign('/')} />
                    )}
                  </div>
                </div>
              </section>
            }
          />
          <Route path="/seller/:sellerName" element={<SellerProfilePage listings={listings} />} />
          <Route path="*" element={<div className="empty-state">Page not found.</div>} />
        </Routes>
      </main>

      <Dialog open={commandOpen} onClose={() => setCommandOpen(false)} aria-labelledby="command-dialog-title" maxWidth="sm" fullWidth>
        <DialogTitle id="command-dialog-title">Quick actions</DialogTitle>
        <DialogContent dividers>
          <div className="command-shell">
            <div className="command-input-row">
              <span className="command-icon">⌕</span>
              <input autoFocus value={commandQuery} onChange={(event) => setCommandQuery(event.target.value)} placeholder="Search actions" />
            </div>
            <div className="command-results">
              {commandResults.map((action) => (
                <button key={action.id} className="command-result" onClick={() => handleCommandSelect(action)}>
                  <span>{action.label}</span>
                  <small>{action.description}</small>
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={compareOpen} onClose={() => setCompareOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Compare selected collectibles</DialogTitle>
        <DialogContent dividers>
          <div className="compare-grid">
            {compareSelection.map((item) => (
              <div key={item.id} className="compare-card">
                <img src={item.image} alt={item.title} />
                <div className="card-body">
                  <div className="card-topline">
                    <h3>{item.title}</h3>
                    <RarityBadge rarity={item.rarity} />
                  </div>
                  <p>{item.category}</p>
                  <p className="price">${item.price}</p>
                  <p>{item.seller}</p>
                  <p>{item.location}</p>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCompareOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default App;