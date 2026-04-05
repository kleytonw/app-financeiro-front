import React, { ReactNode } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import { CartaoProvider, useCartao } from './CartaoContext';
import { TransacaoProvider, useTransacao } from './TransacaoContext';
import { CategoriaProvider, useCategoria } from './CategoriaContext';
import { DependenteProvider, useDependente } from './DependenteContext';

export {
  AuthProvider,
  useAuth,
  CartaoProvider,
  useCartao,
  TransacaoProvider,
  useTransacao,
  CategoriaProvider,
  useCategoria,
  DependenteProvider,
  useDependente,
};

interface AppProvidersProps {
  children: ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
  return (
    <AuthProvider>
      <CartaoProvider>
        <TransacaoProvider>
          <CategoriaProvider>
            <DependenteProvider>
              {children}
            </DependenteProvider>
          </CategoriaProvider>
        </TransacaoProvider>
      </CartaoProvider>
    </AuthProvider>
  );
};
