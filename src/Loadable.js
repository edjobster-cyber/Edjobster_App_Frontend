import React, { Suspense } from 'react';
import Loader from './components/Loader'; // your loader

export default function Loadable(importFunc) {
  const LazyComponent = React.lazy(importFunc);

  return (props) => (
    <Suspense fallback={<Loader />}>
      <LazyComponent {...props} />
    </Suspense>
  );
}
