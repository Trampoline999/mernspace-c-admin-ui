"use client";
import React, { useState } from "react";
import { Sidebar, SidebarBody, SidebarLink, useSidebar } from "@/components/ui/sidebar";
import {
  Home,
  Utensils,
  TrendingUp,
  ShoppingBasketIcon,
  Users,
  BadgePercent,
  Pizza,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";


const MotionSpan = motion.span;
const EASE_OUT = [0.23, 1, 0.32, 1];
const SIDEBAR_STORAGE_KEY = "admin-sidebar-open";

export default function AppSidebar({ role }) {

  const sidebar_links = [
    {
      label: "Home",
      href: "/home",
      icon: (
        <Home
          aria-hidden="true"
          strokeWidth={2.15}
          className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200"
        />
      ),
    },
    {
      label: "Products",
      href: "/products",
      icon: (
        <ShoppingBasketIcon
          aria-hidden="true"
          strokeWidth={2.15}
          className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200"
        />
      ),
    },
    {
      label: "Sales",
      href: "/sales",
      icon: (
        <TrendingUp
          aria-hidden="true"
          strokeWidth={2.15}
          className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200"
        />
      ),
    },
    {
      label: "Promos",
      href: "/promos",
      icon: (
        <BadgePercent
          aria-hidden="true"
          strokeWidth={2.15}
          className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200"
        />
      ),
    },
  ];

  //[refactor]
  const checkAdmin = () => {
    if (role === 'admin') {
      const adminLinks = [...sidebar_links];
      adminLinks.splice(1, 0, {
        label: "Users",
        href: "/users",
        icon: (
          <Users
            aria-hidden="true"
            strokeWidth={2.15}
            className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200"
          />
        ),
      },
        {
          label: "Restaurants",
          href: "/tenants",
          icon: (
            <Utensils
              aria-hidden="true"
              strokeWidth={2.15}
              className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200"
            />
          ),
        });
      return adminLinks;
    }
    return sidebar_links;
  };


  const [open, setOpen] = useState(() => {
    try {
      const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY);
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  });

  const updateOpen = (next) => {
    setOpen((prev) => {
      const resolved = typeof next === "function" ? next(prev) : next;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(resolved));
      } catch {
        // Ignore storage errors in restricted environments
      }
      return resolved;
    });
  };

  const shouldReduceMotion = useReducedMotion();
  return (
    <div className="h-full relative z-20">
      <Sidebar open={open} setOpen={updateOpen} animate={true}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
            <Logo />
            <div className="mt-8 flex flex-col gap-2">
              {checkAdmin().map((link, idx) => (
                <SidebarLink key={idx} link={link} />
              ))}
            </div>
          </div>
          <div>
            <button
              type="button"
              onClick={() => updateOpen((prev) => !prev)}
              className="flex items-center h-10 w-full rounded-md text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-700/60 transition-[background-color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.96] cursor-pointer border-0 bg-transparent overflow-hidden select-none"
              title={open ? "Collapse sidebar" : "Expand sidebar"}
              aria-label={open ? "Collapse sidebar" : "Expand sidebar"}
            >
              <span className="h-10 w-10 shrink-0 flex items-center justify-center">
                <AnimatePresence initial={false} mode="popLayout">
                  <MotionSpan
                    key={open ? "collapse" : "expand"}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.25, filter: "blur(4px)" }
                    }
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.25, filter: "blur(4px)" }
                    }
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.15 }
                        : { type: "spring", duration: 0.3, bounce: 0 }
                    }
                    className="flex items-center justify-center"
                  >
                    {open ? (
                      <PanelLeftClose
                        aria-hidden="true"
                        strokeWidth={2.15}
                        className="h-5 w-5 text-neutral-700 dark:text-neutral-200"
                      />
                    ) : (
                      <PanelLeftOpen
                        aria-hidden="true"
                        strokeWidth={2.15}
                        className="h-5 w-5 text-neutral-700 dark:text-neutral-200"
                      />
                    )}
                  </MotionSpan>
                </AnimatePresence>
              </span>
              <MotionSpan
                initial={false}
                animate={{
                  opacity: open ? 1 : 0,
                  x: shouldReduceMotion ? 0 : open ? 0 : -4,
                }}
                transition={{
                  duration: shouldReduceMotion ? 0.12 : 0.18,
                  ease: EASE_OUT,
                }}
                className="text-sm font-medium text-neutral-700 dark:text-neutral-200 whitespace-nowrap"
              >
                Collapse
              </MotionSpan>
            </button>
          </div>
        </SidebarBody>
      </Sidebar>
    </div>
  );
}

export { AppSidebar };

export const Logo = () => {
  const { open } = useSidebar();
  const shouldReduceMotion = useReducedMotion();
  return (
    <a
      href="#"
      className="relative z-20 flex items-center h-10 w-full rounded-md text-sm font-normal text-black hover:bg-neutral-200/60 dark:hover:bg-neutral-700/60 transition-[background-color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.96] overflow-hidden select-none"
    >
      <span className="h-10 w-10 shrink-0 flex items-center justify-center">
        <Pizza aria-hidden="true" strokeWidth={2.15} className="h-6 w-6 shrink-0 text-[#F65F42]" />
      </span>
      <MotionSpan
        initial={false}
        animate={{
          opacity: open ? 1 : 0,
          x: shouldReduceMotion ? 0 : open ? 0 : -4,
        }}
        transition={{
          duration: shouldReduceMotion ? 0.12 : 0.18,
          ease: EASE_OUT,
        }}
        className="font-medium whitespace-nowrap text-black dark:text-white"
      >
        Slice Theory
      </MotionSpan>
    </a>
  );
};

export const LogoIcon = () => {
  return (
    <a
      href="#"
      className="relative z-20 flex items-center justify-center w-10 h-10 rounded-md text-sm font-normal text-black hover:bg-neutral-200/60 dark:hover:bg-neutral-700/60 transition-colors"
    >
      <Pizza className="h-6 w-6 shrink-0 text-[#F65F42]" />
    </a>
  );
};
