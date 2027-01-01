import { useContext } from 'react';
import { DoctorContext } from '../context/DoctorContext.jsx';

export function useDoctor() {
  const context = useContext(DoctorContext);
  if (!context) throw new Error('useDoctor must be used within DoctorProvider');
  return context;
}
