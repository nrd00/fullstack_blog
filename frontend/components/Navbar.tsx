"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  Hand,
  Newspaper,
  Menu,
  X,
  UserRound,
  Timeline,
  Settings,
  User,
  FilePlus2,
  Files,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import Button from "./Button";
import AccountMenu from "./ProfileMenu";
import { useAuth } from "@/app/context/AuthContext";
import Image from "next/image";
import Logo from "@/assets/logo.png";

const navItems = [
  { name: "Home", href: "/", Icon: House },
  { name: "About", href: "/about", Icon: Hand },
  { name: "Blogs", href: "/blogs", Icon: Newspaper },
  { name: "Categories", href: "/categories", Icon: Timeline },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [mobileAccountOpen, setMobileAccountOpen] = useState(false);

  const { isLoggedIn, isReady, user, logout } = useAuth();

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  return (
    <>
      <header className="hidden md:block sticky top-0 z-50 border-b border-black/5 bg-white/50 backdrop-blur-xl">
        <nav
          className="relative mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-8"
          aria-label="Main navigation"
        >
          {/* Logo */}
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="shrink-0 text-2xl font-medium tracking-tight text-black sm:text-3xl hover:text-gray-500"
          >
            <Image src={Logo} alt="Company Logo" className="h-10 w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-6 sm:flex md:gap-9">
            {navItems.map(({ name, href }) => {
              const active = isActive(href);

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`group flex min-w-8 flex-col items-center gap-1 border-b-2 py-1 transition-colors sm:min-w-14 ${
                    active
                      ? "border-black text-black"
                      : "text-black border-transparent hover:text-gray-500"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="text-sm font-medium">{name}</span>
                  </span>
                </Link>
              );
            })}

            {isReady && (isLoggedIn ? <AccountMenu /> : <Button />)}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="flex size-10 items-center justify-center rounded-full border border-black/10 text-black transition-colors hover:bg-black/5 sm:hidden"
            aria-label={
              isOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
          >
            {isOpen ? (
              <X size={21} strokeWidth={1.7} />
            ) : (
              <Menu size={21} strokeWidth={1.7} />
            )}
          </button>

          {/* Mobile Dropdown
       <div
         id="mobile-navigation"
         className={`absolute left-0 right-0 top-full overflow-visible border-b border-black/5 bg-white/95 shadow-lg shadow-black/5 backdrop-blur-xl transition-all duration-300 sm:hidden ${
           isOpen
             ? "visible translate-y-0 opacity-100"
             : "invisible -translate-y-2 opacity-0 pointer-events-none"
         }`}
       >
         <div className="mx-auto max-w-7xl space-y-1 px-5 py-4 sm:px-8">
           {navItems.map(({ name, href, Icon }) => {
             const active = isActive(href);


             return (
               <Link
                 key={href}
                 href={href}
                 onClick={() => setIsOpen(false)}
                 aria-current={active ? "page" : undefined}
                 className={`group flex items-center justify-between rounded-xl px-4 py-3 transition-colors ${
                   active
                     ? "bg-black/5 text-black"
                     : "text-gray-600 hover:bg-black/5 hover:text-black"
                 }`}
               >
                 <span className="flex items-center gap-3">
                   <Icon size={20} strokeWidth={1.7} />
                   <span className="text-sm font-medium">{name}</span>
                 </span>


                 <span className="flex items-center gap-2">
                   {active && (
                     <span className="size-1.5 rounded-full bg-black" />
                   )}
                   <ArrowUpRight
                     size={16}
                     className="opacity-40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                   />
                 </span>
               </Link>
             );
           })}
         </div>
         <div className="pb-4 px-5 ">
           {isReady && (isLoggedIn ? <AccountMenu /> : <Button />)}
         </div>
       </div> */}
        </nav>
      </header>
      {/* ================= MOBILE BOTTOM NAVBAR ================= */}

      {/* ================= MOBILE BOTTOM NAVBAR ================= */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200/80 bg-white/95 backdrop-blur-xl md:hidden"
      >
        <div className="flex h-16 items-center justify-around px-1">
          {/* Main Navigation Items */}
          {navItems.map(({ name, href, Icon }) => {
            const active = isActive(href);

            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-1 transition-colors ${
                  active ? "text-violet-700" : "text-gray-500"
                }`}
              >
                <Icon size={21} strokeWidth={active ? 2.2 : 1.7} />

                <span className="text-[10px] font-medium">{name}</span>
              </Link>
            );
          })}

          {/* Account Menu */}
          <div className="relative flex h-full min-w-0 flex-1 items-center justify-center">
            <button
              type="button"
              onClick={() => setMobileAccountOpen((prev) => !prev)}
              aria-label="Open account menu"
              aria-expanded={mobileAccountOpen}
              className={`flex h-full w-full flex-col items-center justify-center gap-1 transition-colors ${
                mobileAccountOpen || pathname.startsWith("/admin")
                  ? "text-violet-700"
                  : "text-gray-500"
              }`}
            >
              {isReady && isLoggedIn ? (
                <Settings size={21} strokeWidth={1.8} />
              ) : (
                <UserRound size={21} strokeWidth={1.8} />
              )}

              <span className="text-[10px] font-medium">Account</span>
            </button>

            {/* Account Dropdown */}
            {mobileAccountOpen && isReady && (
              <div className="absolute bottom-full right-0 z-[60] mb-3 w-64 rounded-2xl border border-gray-200 bg-white p-3 text-black shadow-xl">
                {isLoggedIn ? (
                  <>
                    <div className="border-b border-gray-100 px-3 py-3">
                      <p className="truncate text-sm font-semibold">
                        {user?.name || "Account"}
                      </p>
                      <p className="mt-1 truncate text-xs text-gray-500">
                        {user?.email || "Signed in"}
                      </p>
                    </div>

                    <Link
                      href="/admin/profile"
                      onClick={() => setMobileAccountOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-gray-100"
                    >
                      <User size={18} />
                      Profile
                    </Link>

                    <Link
                      href="/admin"
                      onClick={() => setMobileAccountOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-gray-100"
                    >
                      <LayoutDashboard size={18} />
                      Dashboard
                    </Link>

                    <Link
                      href="/admin/blogs/new"
                      onClick={() => setMobileAccountOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-gray-100"
                    >
                      <FilePlus2 size={18} />
                      Create Post
                    </Link>

                    <Link
                      href="/admin"
                      onClick={() => setMobileAccountOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-gray-100"
                    >
                      <Files size={18} />
                      Manage Posts
                    </Link>

                    <div className="my-2 border-t border-gray-100" />

                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMobileAccountOpen(false);
                        router.replace("/");
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={18} />
                      Logout
                    </button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileAccountOpen(false)}
                    className="block rounded-xl px-3 py-3 text-sm font-medium hover:bg-gray-100"
                  >
                    Login
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        {/* iPhone safe area */}
        <div className="h-[env(safe-area-inset-bottom)]" />
      </nav>
    </>
  );
}
