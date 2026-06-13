import { history } from '@umijs/max';
import { useEffect } from 'react';

export default function IndexPage() {
  useEffect(() => {
    history.push('/dashboard');
  }, []);

  return null;
}
