'use client'

import Link from 'next/link'
import {
  TrophyIcon,
  UsersIcon,
  GavelIcon,
  CalendarIcon,
  StarIcon,
  ArrowRightIcon,
} from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="to-surface relative bg-gradient-to-br from-brand/10 via-background">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="mb-6 text-4xl font-bold text-text-primary md:text-6xl">
              CricLive
            </h1>
            <p className="mx-auto mb-8 max-w-3xl text-xl text-text-secondary md:text-2xl">
              The ultimate platform for cricket club tournament management and
              live auctions. Streamline your tournaments, engage your community,
              and raise funds like never before.
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                href="/register/player"
                className="btn-primary px-8 py-4 text-lg"
              >
                Join Tournament
              </Link>
              <Link href="/login" className="btn-secondary px-8 py-4 text-lg">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-surface py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-text-primary md:text-4xl">
              Everything You Need for Cricket Success
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-text-secondary">
              From player registration to live auctions, we've got all the tools
              to make your cricket club thrive.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {/* Player Registration */}
            <div className="card text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-brand/10">
                <UsersIcon className="h-8 w-8 text-brand" />
              </div>
              <h3 className="mb-4 text-xl font-semibold text-text-primary">
                Player Registration
              </h3>
              <p className="mb-6 text-text-secondary">
                Simple, mobile-friendly registration process with comprehensive
                player profiles, medical information, and tournament sign-up.
              </p>
              <Link
                href="/register/player"
                className="inline-flex items-center font-medium text-brand hover:text-brand-hover"
              >
                Register Now
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Link>
            </div>

            {/* Tournament Management */}
            <div className="card text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-brand/10">
                <TrophyIcon className="h-8 w-8 text-brand" />
              </div>
              <h3 className="mb-4 text-xl font-semibold text-text-primary">
                Tournament Management
              </h3>
              <p className="mb-6 text-text-secondary">
                Complete tournament lifecycle management with team assignments,
                scheduling, and real-time updates for organizers.
              </p>
              <Link
                href="/owner"
                className="inline-flex items-center font-medium text-brand hover:text-brand-hover"
              >
                Manage Tournaments
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Link>
            </div>

            {/* Live Auctions */}
            <div className="card text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-brand/10">
                <GavelIcon className="h-8 w-8 text-brand" />
              </div>
              <h3 className="mb-4 text-xl font-semibold text-text-primary">
                Live Auctions
              </h3>
              <p className="mb-6 text-text-secondary">
                Real-time bidding platform with sub-500ms latency, budget
                management, and engaging fundraising experience.
              </p>
              <Link
                href="/auctions"
                className="inline-flex items-center font-medium text-brand hover:text-brand-hover"
              >
                Join Auction
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-text-primary md:text-4xl">
              How It Works
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-text-secondary">
              Get started in minutes with our simple three-step process
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-xl font-bold text-white">
                1
              </div>
              <h3 className="mb-3 text-xl font-semibold text-text-primary">
                Register
              </h3>
              <p className="text-text-secondary">
                Create your account and complete your player profile with all
                necessary information.
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-xl font-bold text-white">
                2
              </div>
              <h3 className="mb-3 text-xl font-semibold text-text-primary">
                Join Tournament
              </h3>
              <p className="text-text-secondary">
                Browse available tournaments and register for the ones that
                interest you.
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-xl font-bold text-white">
                3
              </div>
              <h3 className="mb-3 text-xl font-semibold text-text-primary">
                Participate
              </h3>
              <p className="text-text-secondary">
                Play in tournaments and participate in live auctions to support
                your club.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-surface py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 text-center md:grid-cols-4">
            <div>
              <div className="mb-2 text-3xl font-bold text-brand md:text-4xl">
                500+
              </div>
              <div className="text-text-secondary">Active Players</div>
            </div>
            <div>
              <div className="mb-2 text-3xl font-bold text-brand md:text-4xl">
                50+
              </div>
              <div className="text-text-secondary">Tournaments</div>
            </div>
            <div>
              <div className="mb-2 text-3xl font-bold text-brand md:text-4xl">
                $25K+
              </div>
              <div className="text-text-secondary">Funds Raised</div>
            </div>
            <div>
              <div className="mb-2 text-3xl font-bold text-brand md:text-4xl">
                99.9%
              </div>
              <div className="text-text-secondary">Uptime</div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-text-primary md:text-4xl">
              What Our Users Say
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="card">
              <div className="mb-4 flex items-center">
                {[...Array(5)].map((_, i) => (
                  <StarIcon
                    key={i}
                    className="h-5 w-5 fill-current text-yellow-400"
                  />
                ))}
              </div>
              <p className="mb-4 text-text-secondary">
                "CricLive has transformed how we manage our cricket club. The
                player registration is so smooth, and the live auctions are
                incredibly engaging!"
              </p>
              <div className="font-medium text-text-primary">
                - John Smith, Club Owner
              </div>
            </div>

            <div className="card">
              <div className="mb-4 flex items-center">
                {[...Array(5)].map((_, i) => (
                  <StarIcon
                    key={i}
                    className="h-5 w-5 fill-current text-yellow-400"
                  />
                ))}
              </div>
              <p className="mb-4 text-text-secondary">
                "As a player, I love how easy it is to register and stay updated
                with tournament information. The mobile experience is
                fantastic!"
              </p>
              <div className="font-medium text-text-primary">
                - Sarah Johnson, Player
              </div>
            </div>

            <div className="card">
              <div className="mb-4 flex items-center">
                {[...Array(5)].map((_, i) => (
                  <StarIcon
                    key={i}
                    className="h-5 w-5 fill-current text-yellow-400"
                  />
                ))}
              </div>
              <p className="mb-4 text-text-secondary">
                "The live auction feature is a game-changer for fundraising.
                Real-time bidding creates excitement and drives higher
                participation."
              </p>
              <div className="font-medium text-text-primary">
                - Mike Davis, Tournament Organizer
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-brand/5 py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="mb-6 text-3xl font-bold text-text-primary md:text-4xl">
            Ready to Transform Your Cricket Club?
          </h2>
          <p className="mb-8 text-lg text-text-secondary">
            Join thousands of cricket enthusiasts who are already using CricLive
            to manage their tournaments and raise funds through live auctions.
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="/register/player"
              className="btn-primary px-8 py-4 text-lg"
            >
              Get Started Free
            </Link>
            <Link href="/login" className="btn-secondary px-8 py-4 text-lg">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-surface border-t border-border py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div>
              <h3 className="mb-4 text-lg font-semibold text-text-primary">
                CricLive
              </h3>
              <p className="text-text-secondary">
                The ultimate platform for cricket club tournament management and
                live auctions.
              </p>
            </div>

            <div>
              <h4 className="mb-4 font-medium text-text-primary">Features</h4>
              <ul className="space-y-2 text-text-secondary">
                <li>
                  <Link
                    href="/register/player"
                    className="hover:text-text-primary"
                  >
                    Player Registration
                  </Link>
                </li>
                <li>
                  <Link href="/owner" className="hover:text-text-primary">
                    Tournament Management
                  </Link>
                </li>
                <li>
                  <Link href="/auctions" className="hover:text-text-primary">
                    Live Auctions
                  </Link>
                </li>
                <li>
                  <Link href="/club" className="hover:text-text-primary">
                    Club Dashboard
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-4 font-medium text-text-primary">Support</h4>
              <ul className="space-y-2 text-text-secondary">
                <li>
                  <Link href="/help" className="hover:text-text-primary">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-text-primary">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-text-primary">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-text-primary">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-4 font-medium text-text-primary">Connect</h4>
              <ul className="space-y-2 text-text-secondary">
                <li>
                  <Link href="/about" className="hover:text-text-primary">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-text-primary">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/careers" className="hover:text-text-primary">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="/press" className="hover:text-text-primary">
                    Press
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-border pt-8 text-center text-text-secondary">
            <p>&copy; 2024 CricLive. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
