'use client';

import { createContext, useContext } from 'react';

const Contexto = createContext(null);

export const useSesion = () => useContext(Contexto);

export default function Sesion({ nombre, esDemo, children }) {
  return <Contexto value={{ nombre, esDemo }}>{children}</Contexto>;
}
