// Fabric.js configuration, selection handles per theme and the canvas itself.

fabric.filterBackend = new fabric.Canvas2dFilterBackend(); // works on any GPU / image size
fabric.Object.NUM_FRACTION_DIGITS = 5; // keep exact sizes through undo / save (default rounds to 0.01)

// Selection handles follow the theme.
const HANDLES = {
  '90s': {
    transparentCorners: false, cornerColor: '#000080', cornerStrokeColor: '#ffffff',
    borderColor: '#000000', borderDashArray: [4, 3], cornerSize: 8, cornerStyle: 'rect', borderScaleFactor: 1,
  },
  '2000s': {
    transparentCorners: false, cornerColor: '#ffffff', cornerStrokeColor: '#316ac5',
    borderColor: '#316ac5', borderDashArray: null, cornerSize: 10, cornerStyle: 'circle', borderScaleFactor: 1.5,
  },
  pixel: {
    transparentCorners: false, cornerColor: '#ffb238', cornerStrokeColor: '#14131d',
    borderColor: '#ffb238', borderDashArray: null, cornerSize: 9, cornerStyle: 'rect', borderScaleFactor: 2,
  },
  minimal: {
    transparentCorners: false, cornerColor: '#ffffff', cornerStrokeColor: '#111111',
    borderColor: '#111111', borderDashArray: null, cornerSize: 9, cornerStyle: 'circle', borderScaleFactor: 1,
  },
  catalog: {
    transparentCorners: false, cornerColor: '#f26a1b', cornerStrokeColor: '#141414',
    borderColor: '#141414', borderDashArray: null, cornerSize: 8, cornerStyle: 'rect', borderScaleFactor: 1,
  },
  'catalog-dark': {
    transparentCorners: false, cornerColor: '#f26a1b', cornerStrokeColor: '#141414',
    borderColor: '#f26a1b', borderDashArray: null, cornerSize: 8, cornerStyle: 'rect', borderScaleFactor: 1,
  },
  'minimal-dark': {
    transparentCorners: false, cornerColor: '#ffffff', cornerStrokeColor: '#161618',
    borderColor: '#8c8c92', borderDashArray: null, cornerSize: 9, cornerStyle: 'circle', borderScaleFactor: 1,
  },
};
