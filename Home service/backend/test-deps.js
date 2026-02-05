// test-deps.js
try {
  const express = require('express');
  const mongoose = require('mongoose');
  console.log('✅ Dependencies are installed correctly!');
  console.log('Express version:', require('express/package.json').version);
  console.log('Mongoose version:', require('mongoose/package.json').version);
} catch (error) {
  console.error('❌ Missing dependencies:', error.message);
  console.log('Run: npm install');
}