/**
 * download.js - v4.3 (Optimized)
 * A file download utility supporting Blob, dataURL, and URL sources
 * [MIT License] https://github.com/rndme/download
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof exports === 'object') {
    module.exports = factory();
  } else {
    root.download = factory();
  }
}(this, function () {
  'use strict';

  const DEFAULT_MIME = 'application/octet-stream';
  const MAX_DATA_URL_LENGTH = 1024 * 1024 * 1.999; // ~2MB

  // Feature detection
  const supports = {
    blob: typeof Blob !== 'undefined',
    msSaveBlob: typeof navigator.msSaveBlob !== 'undefined',
    downloadAttr: 'download' in document.createElement('a'),
    objectURL: typeof URL !== 'undefined' && 'createObjectURL' in URL
  };

  // Helper functions
  const createHiddenAnchor = () => {
    const a = document.createElement('a');
    a.style.display = 'none';
    a.className = 'download-js-link';
    document.body.appendChild(a);
    return a;
  };

  const removeHiddenAnchor = (anchor) => {
    setTimeout(() => {
      document.body.removeChild(anchor);
    }, 66);
  };

  const dataUrlToBlob = (strUrl) => {
    const parts = strUrl.split(/[:;,]/);
    const type = parts[1];
    const decoder = parts[2] === 'base64' ? atob : decodeURIComponent;
    const binData = decoder(parts.pop());
    const uiArr = new Uint8Array(binData.length);

    for (let i = 0; i < binData.length; ++i) {
      uiArr[i] = binData.charCodeAt(i);
    }

    return new Blob([uiArr], { type });
  };

  const downloadFromUrl = (url, fileName) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.responseType = 'blob';
    
    xhr.onload = function(e) {
      if (this.status === 200) {
        download(this.response, fileName, DEFAULT_MIME);
      }
    };
    
    xhr.send();
    return xhr;
  };

  const saveWithAnchor = (url, fileName, revoke) => {
    const anchor = createHiddenAnchor();
    anchor.href = url;
    anchor.setAttribute('download', fileName);
    anchor.click();
    
    if (revoke) {
      setTimeout(() => {
        URL.revokeObjectURL(anchor.href);
      }, 250);
    }
    
    removeHiddenAnchor(anchor);
  };

  const saveWithIframe = (url) => {
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
    iframe.src = url;
    
    setTimeout(() => {
      document.body.removeChild(iframe);
    }, 333);
  };

  // Main download function
  return function download(data, strFileName, strMimeType) {
    let payload = data;
    let mimeType = strMimeType || DEFAULT_MIME;
    let fileName = strFileName || 'download';
    
    // Handle URL-only case
    if (!strFileName && !strMimeType && typeof data === 'string' && data.length < 2048) {
      const url = data;
      fileName = url.split('/').pop().split('?')[0];
      
      if (url.startsWith('http') && new URL(url).origin === window.location.origin) {
        return downloadFromUrl(url, fileName);
      }
    }

    // Handle DataURLs
    if (typeof payload === 'string' && payload.startsWith('data:')) {
      if (payload.length > MAX_DATA_URL_LENGTH && supports.blob) {
        payload = dataUrlToBlob(payload);
        mimeType = payload.type || mimeType;
      } else if (supports.msSaveBlob) {
        return navigator.msSaveBlob(dataUrlToBlob(payload), fileName);
      } else {
        return saveWithAnchor(payload, fileName, false);
      }
    }

    // Convert string payload to Blob if needed
    if (typeof payload === 'string' && /[\x80-\xff]/.test(payload)) {
      const uiArr = new Uint8Array(payload.length);
      for (let i = 0; i < payload.length; ++i) {
        uiArr[i] = payload.charCodeAt(i);
      }
      payload = new Blob([uiArr], { type: mimeType });
    }

    // Create Blob if not already one
    const blob = payload instanceof Blob ? payload : new Blob([payload], { type: mimeType });

    // Use the best available method
    if (supports.msSaveBlob) {
      return navigator.msSaveBlob(blob, fileName);
    }

    if (supports.objectURL) {
      const objectUrl = URL.createObjectURL(blob);
      saveWithAnchor(objectUrl, fileName, true);
      return true;
    }

    // Fallback for older browsers
    if (supports.blob) {
      const reader = new FileReader();
      reader.onload = function() {
        saveWithAnchor(this.result, fileName, false);
      };
      reader.readAsDataURL(blob);
      return true;
    }

    // Last resort fallback
    if (typeof blob === 'string') {
      try {
        saveWithAnchor(`data:${mimeType};base64,${btoa(blob)}`, fileName, false);
      } catch (e) {
        saveWithAnchor(`data:${mimeType},${encodeURIComponent(blob)}`, fileName, false);
      }
      return true;
    }

    throw new Error('Unsupported download method');
  };
}));