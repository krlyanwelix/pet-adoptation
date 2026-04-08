/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from '@/src/components/Layout';
import Home from '@/src/pages/Home';
import Adopt from '@/src/pages/Adopt';
import Encyclopedia from '@/src/pages/Encyclopedia';
import Community from '@/src/pages/Community';
import Login from '@/src/pages/Login';
import Register from '@/src/pages/Register';
import PetDetail from '@/src/pages/PetDetail';
import AdoptionSuccess from '@/src/pages/AdoptionSuccess';

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/adopt" element={<Adopt />} />
          <Route path="/encyclopedia" element={<Encyclopedia />} />
          <Route path="/community" element={<Community />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/pet/:id" element={<PetDetail />} />
          <Route path="/adoption-success" element={<AdoptionSuccess />} />
        </Routes>
      </Layout>
    </Router>
  );
}
