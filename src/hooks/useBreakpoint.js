import { useMediaQuery } from 'react-responsive'
import { breakpoints } from '../config/breakpoints'

export function useIsSmUp() {
  return useMediaQuery({ minWidth: breakpoints.sm })
}

export function useIsMdUp() {
  return useMediaQuery({ minWidth: breakpoints.md })
}

export function useIsLgUp() {
  return useMediaQuery({ minWidth: breakpoints.lg })
}

export function useIsXlUp() {
  return useMediaQuery({ minWidth: breakpoints.xl })
}

export function useIsMobile() {
  return useMediaQuery({ maxWidth: breakpoints.md - 1 })
}