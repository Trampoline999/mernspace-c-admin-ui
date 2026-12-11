import React, { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronsUpDown, Loader2, Search, X } from "lucide-react";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import useDebounce from "@/hooks/useDebounce.js";
import { getTenants } from "@/http/api";

export function RestaurantSearchField({
  value,
  initialName = "",
  onChange,
  error,
  disabled = false,
}) {
  const [searchText, setSearchText] = useState(initialName);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const debouncedSearch = useDebounce(searchText, 300);

  // Close dropdown when clicking anywhere outside this field
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick, true);
    return () => document.removeEventListener("mousedown", handleOutsideClick, true);
  }, []);

  const { data: restaurants = [], isFetching, isError } = useQuery({
    queryKey: ["tenants", "search", debouncedSearch],
    queryFn: async () => {
      const params = new URLSearchParams({ currentPage: "1", perPage: "20" });
      if (debouncedSearch.trim()) {
        params.set("search", debouncedSearch.trim());
      }
      const response = await getTenants(params.toString());
      const list = response?.data?.data || response?.data?.tenants || [];
      const query = debouncedSearch.trim().toLowerCase();
      return query
        ? list.filter((item) =>
            String(item.name || item.label || "").toLowerCase().includes(query)
          )
        : list;
    },
    enabled: isOpen || Boolean(debouncedSearch.trim()),
  });

  const handleInputChange = (e) => {
    setSearchText(e.target.value);
    if (value) onChange("");
    setIsOpen(true);
  };

  const handleSelect = (restaurant) => {
    setSearchText(restaurant.name || restaurant.label || "");
    onChange(String(restaurant.id));
    setIsOpen(false);
  };

  const handleClear = () => {
    setSearchText("");
    onChange("");
    setIsOpen(true);
  };

  return (
    <Field data-invalid={Boolean(error) || undefined} className="gap-2">
      <FieldLabel
        htmlFor="restaurant-search"
        className="text-sm font-medium text-neutral-900 dark:text-neutral-100"
      >
        Restaurant
      </FieldLabel>

      <div
        ref={containerRef}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setIsOpen(false);
          }
        }}
        className="relative"
      >
        <div className="relative">
          <Search
            aria-hidden="true"
            strokeWidth={2}
            className="size-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />

          <Input
            id="restaurant-search"
            type="text"
            role="combobox"
            aria-expanded={isOpen}
            aria-controls="restaurant-search-listbox"
            aria-autocomplete="list"
            aria-invalid={Boolean(error) || undefined}
            autoComplete="off"
            disabled={disabled}
            placeholder="Search restaurant..."
            value={searchText}
            onFocus={() => setIsOpen(true)}
            onChange={handleInputChange}
            className="pl-9 pr-9"
          />

          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center text-neutral-400">
            {isFetching ? (
              <Loader2
                aria-hidden="true"
                strokeWidth={2.2}
                className="size-4 animate-spin text-neutral-500 pointer-events-none"
              />
            ) : searchText ? (
              <button
                type="button"
                aria-label="Clear search"
                disabled={disabled}
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleClear}
                className="relative size-5 rounded-full bg-neutral-200/80 hover:bg-neutral-300/80 dark:bg-neutral-700 dark:hover:bg-neutral-600 text-neutral-600 dark:text-neutral-200 flex items-center justify-center transition-colors duration-150 after:absolute after:-inset-2 cursor-pointer"
              >
                <X aria-hidden="true" strokeWidth={2.25} className="size-3" />
              </button>
            ) : (
              <ChevronsUpDown
                aria-hidden="true"
                strokeWidth={2}
                className="size-4 opacity-60 pointer-events-none"
              />
            )}
          </div>
        </div>

        {isOpen && (
          <div
            id="restaurant-search-listbox"
            role="listbox"
            className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-[14px] border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 p-1 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.12)] dark:shadow-[0_14px_32px_-6px_rgba(0,0,0,0.5)] overflow-hidden"
          >
            <div className="max-h-52 overflow-y-auto space-y-0.5">
              {isFetching && restaurants.length === 0 ? (
                <div className="py-5 text-center text-sm text-neutral-400">Searching...</div>
              ) : isError ? (
                <div className="py-5 text-center text-sm text-red-500">
                  Failed to load restaurants
                </div>
              ) : restaurants.length === 0 ? (
                <div className="py-5 text-center text-sm text-neutral-400">
                  No restaurants found
                </div>
              ) : (
                restaurants.map((restaurant) => {
                  const id = String(restaurant.id);
                  const name = restaurant.name || restaurant.label || "";
                  const isSelected = String(value) === id;
                  return (
                    <div
                      key={id}
                      role="option"
                      aria-selected={isSelected}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(restaurant);
                      }}
                      className={`flex items-center px-2.5 py-1.5 text-sm rounded-[10px] cursor-pointer transition-colors duration-100 select-none ${
                        isSelected
                          ? "bg-neutral-100 dark:bg-neutral-800 font-medium text-neutral-950 dark:text-white"
                          : "text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100/90 dark:hover:bg-neutral-800/70"
                      }`}
                    >
                      <span className="truncate">{name}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {error && <FieldError className="text-xs font-medium mt-0.5">{error}</FieldError>}
    </Field>
  );
}
