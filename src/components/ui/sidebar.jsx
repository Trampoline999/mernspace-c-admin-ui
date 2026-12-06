"use client";
import { cn } from "@/lib/utils";
import React, { useState, createContext, useContext } from "react";
import { AnimatePresence, motion as Motion, useReducedMotion } from "motion/react";
import { Menu, X } from "lucide-react";
import { NavLink } from "react-router-dom";

// Emil Kowalski easing tokens
const EASE_OUT = [0.23, 1, 0.32, 1];
const EASE_IN_OUT = [0.77, 0, 0.175, 1];
const EASE_DRAWER = [0.32, 0.72, 0, 1];

const SidebarContext = createContext(undefined);

// eslint-disable-next-line react-refresh/only-export-components -- hook and provider are one feature; splitting the file would scatter it
export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

export const SidebarProvider = ({
  children,
  open: openProp,
  setOpen: setOpenProp,
  animate = true
}) => {
  const [openState, setOpenState] = useState(false);

  const open = openProp !== undefined ? openProp : openState;
  const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

  return (
    <SidebarContext.Provider value={{ open, setOpen, animate: animate }}>
      {children}
    </SidebarContext.Provider>
  );
};

export const Sidebar = ({
  children,
  open,
  setOpen,
  animate
}) => {
  return (
    <SidebarProvider open={open} setOpen={setOpen} animate={animate}>
      {children}
    </SidebarProvider>
  );
};

export const SidebarBody = (props) => {
  return (
    <>
      <DesktopSidebar {...props} />
      <MobileSidebar {...(props)} />
    </>
  );
};

export const DesktopSidebar = ({
  className,
  children,
  ...props
}) => {
  const { open, setOpen: _setOpen, animate: _animate } = useSidebar();
  const shouldReduceMotion = useReducedMotion();
  return (
    <>
      <Motion.div
        className={cn(
          "h-full py-4 px-2.5 hidden md:flex md:flex-col bg-neutral-100 dark:bg-neutral-800 shrink-0 overflow-x-hidden border-r border-neutral-200 dark:border-neutral-800 relative z-20",
          className
        )}
        initial={false}
        animate={{
          width: open ? "240px" : "60px",
        }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.2,
          ease: EASE_IN_OUT,
        }}
        {...props}>
        {children}
      </Motion.div>
    </>
  );
};

export const MobileSidebar = ({
  className,
  children,
  ...props
}) => {
  const { open, setOpen } = useSidebar();
  const shouldReduceMotion = useReducedMotion();
  return (
    <>
      <div
        className={cn(
          "h-10 px-4 py-4 flex flex-row md:hidden  items-center justify-between bg-neutral-100 dark:bg-neutral-800 w-full"
        )}
        {...props}>
        <div className="flex justify-end z-20 w-full">
          <Menu
            strokeWidth={2.2}
            className="w-5 h-5 text-neutral-800 dark:text-neutral-200 cursor-pointer"
            onClick={() => setOpen(!open)} />
        </div>
        <AnimatePresence initial={false}>
          {open && (
              <Motion.div
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { transform: "translateX(-100%)", opacity: 0 }
                }
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { transform: "translateX(0%)", opacity: 1 }
                }
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { transform: "translateX(-100%)", opacity: 0 }
                }
                transition={{
                  duration: shouldReduceMotion ? 0.2 : 0.35,
                  ease: shouldReduceMotion ? "easeOut" : EASE_DRAWER,
                }}
              className={cn(
                "fixed h-full w-full inset-0 bg-white dark:bg-neutral-900 p-10 z-[100] flex flex-col justify-between",
                className
              )}>
              <div
                className="absolute right-10 top-10 z-50 text-neutral-800 dark:text-neutral-200 cursor-pointer"
                onClick={() => setOpen(!open)}>
                <X strokeWidth={2.2} className="w-5 h-5" />
              </div>
              {children}
            </Motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export const SidebarLink = ({
  link,
  className,
  ...props
}) => {
  const { open, animate } = useSidebar();
  const shouldReduceMotion = useReducedMotion();
  const labelContent = React.isValidElement(link.label)
    ? link.label.props.children
    : link.label;

  return (
    <NavLink
      to={link.href}
      className={({ isActive }) =>
        cn(
          "flex items-center h-10 w-full rounded-md text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-700/60 transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.96] group/sidebar cursor-pointer overflow-hidden select-none",
          isActive && "bg-neutral-200/80 dark:bg-neutral-700/80 font-medium text-neutral-900 dark:text-white",
          className
        )
      }
      title={typeof labelContent === "string" ? labelContent : undefined}
      {...props}>
      <span className="h-10 w-10 shrink-0 flex items-center justify-center">
        {link.icon}
      </span>
      <Motion.span
        initial={false}
        animate={{
          opacity: animate ? (open ? 1 : 0) : 1,
          x: shouldReduceMotion || !animate ? 0 : open ? 0 : -4,
        }}
        transition={{
          duration: shouldReduceMotion ? 0.12 : 0.18,
          ease: EASE_OUT,
        }}
        className="text-neutral-700 dark:text-neutral-200 text-sm whitespace-nowrap inline-block !p-0 !m-0">
        {labelContent}
      </Motion.span>
    </NavLink>
  );
};
