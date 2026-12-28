import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, Clock, MapPin, Phone, Search, ShieldCheck } from 'lucide-react';
import { Badge, Button, Card, NeuramedLogo } from '../components/ui/Primitives';
import { useNeuramed } from '../context/NeuramedContext';

export default function NGODiscoveryPage() {
  const { ngos, currentUser } = useNeuramed();
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('All');

  const cities = ['All', ...Array.from(new Set(ngos.map((n) => n.city)))];

  const filtered = ngos.filter((n) => {
    const q = search.toLowerCase();
    const matchesSearch =
      n.name.toLowerCase().includes(q) ||
      n.city.toLowerCase().includes(q) ||
      n.accepted_categories.some((c) => c.toLowerCase().includes(q));
    const matchesCity = cityFilter === 'All' || n.city === cityFilter;
    return matchesSearch && matchesCity;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#07131f] text-[#102A43] dark:text-slate-100">
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/">
            <NeuramedLogo showTagline />
          </Link>
          <div className="flex items-center gap-3">
            {currentUser ? (
              <Link to={currentUser.role === 'ngo' ? '/ngo' : currentUser.role === 'admin' ? '/admin' : '/dashboard'}>
                <Button size="sm">Back to Dashboard</Button>
              </Link>
            ) : (
              <Link to="/auth">
                <Button size="sm">Sign In / Donate</Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <Badge variant="info" className="mb-2">
              <ShieldCheck className="h-3.5 w-3.5" /> Admin-Verified Partner Network
            </Badge>
            <h1 className="font-display text-3xl font-bold">NGO Location Discovery</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Medicines are transferred strictly through verified NGOs with licensed pharmacist oversight.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search NGO, city, or category..."
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-4 py-2 text-sm"
              />
            </div>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Cities' : c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ngo) => (
            <Card key={ngo.id} className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600">
                    <Building2 className="h-5 w-5" />
                  </div>
                  {ngo.verification_status === 'verified' ? (
                    <Badge variant="success">
                      <CheckCircle2 className="h-3 w-3" /> Verified NGO
                    </Badge>
                  ) : (
                    <Badge variant="warning">
                      <Clock className="h-3 w-3" /> Pending Verification
                    </Badge>
                  )}
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold">{ngo.name}</h3>
                <p className="text-xs text-slate-400">Reg: {ngo.registration_number}</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{ngo.description}</p>

                <div className="mt-4 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-teal-600" />
                    {ngo.address}, {ngo.city}, {ngo.state}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-teal-600" />
                    {ngo.phone}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {ngo.accepted_categories.map((cat) => (
                    <Badge key={cat} variant="default" className="text-[11px]">
                      {cat}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Link to={currentUser ? '/dashboard/donate' : '/auth?mode=signup'}>
                  <Button
                    variant={ngo.verification_status === 'verified' ? 'primary' : 'outline'}
                    size="sm"
                    className="w-full"
                    disabled={ngo.verification_status !== 'verified'}
                  >
                    {ngo.verification_status === 'verified'
                      ? 'Submit Donation to This NGO'
                      : 'Awaiting Admin Verification'}
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
