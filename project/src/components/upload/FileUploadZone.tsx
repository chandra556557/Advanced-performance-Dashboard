import React from 'react';
import { Upload } from 'lucide-react';
import { ProgressBar } from '../ui/ProgressBar';

interface FileUploadZoneProps {
  isDragging: boolean;
  isLoading: boolean;
  progress: number;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onFileSelect: (file: File) => void | Promise<any>;
  acceptedFormats?: string[];
  disabled?: boolean;
  title?: string;
  description?: string;
  buttonText?: string;
  className?: string;
}

export const FileUploadZone: React.FC<FileUploadZoneProps> = (props) => {
  // Ensure we're in a React context
  if (!React) {
    console.error('❌ FileUploadZone: React is not available!');
    return null;
  }

  // Check if props are defined
  if (!props) {
    console.error('❌ FileUploadZone: Props are undefined!');
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Props Error</h2>
          <p className="text-red-600">Props are undefined. Please check component usage.</p>
        </div>
      </div>
    );
  }

  // Check if props is an empty object
  if (Object.keys(props).length === 0) {
    console.error('❌ FileUploadZone: Props is an empty object!');
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Empty Props Error</h2>
          <p className="text-red-600">Props is an empty object. Please check component usage.</p>
        </div>
      </div>
    );
  }

  // Check if props is an object
  if (typeof props !== 'object' || props === null) {
    console.error('❌ FileUploadZone: Props is not an object!', {
      type: typeof props,
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is not an object. Type: {typeof props}</p>
        </div>
      </div>
    );
  }

  // Check if props is an array
  if (Array.isArray(props)) {
    console.error('❌ FileUploadZone: Props is an array!', {
      length: props.length,
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is an array with {props.length} items. Expected an object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function
  if (typeof props === 'function') {
    console.error('❌ FileUploadZone: Props is a function!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function. Expected an object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a string
  if (typeof props === 'string') {
    console.error('❌ FileUploadZone: Props is a string!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a string: "{props}". Expected an object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a number
  if (typeof props === 'number') {
    console.error('❌ FileUploadZone: Props is a number!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a number: {props}. Expected an object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a boolean
  if (typeof props === 'boolean') {
    console.error('❌ FileUploadZone: Props is a boolean!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a boolean: {props}. Expected an object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a symbol
  if (typeof props === 'symbol') {
    console.error('❌ FileUploadZone: Props is a symbol!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a symbol. Expected an object.</p>
        </div>
      </div>
    );
  }

  // Check if props is undefined
  if (typeof props === 'undefined') {
    console.error('❌ FileUploadZone: Props is undefined!');
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Undefined Props</h2>
          <p className="text-red-600">Props is undefined. Expected an object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a bigint
  if (typeof props === 'bigint') {
    console.error('❌ FileUploadZone: Props is a bigint!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a bigint: {props.toString()}. Expected an object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a Date
  if (props instanceof Date) {
    console.error('❌ FileUploadZone: Props is a Date!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a Date: {props.toISOString()}. Expected an object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a RegExp
  if (props instanceof RegExp) {
    console.error('❌ FileUploadZone: Props is a RegExp!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a RegExp: {props.toString()}. Expected an object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a Map
  if (props instanceof Map) {
    console.error('❌ FileUploadZone: Props is a Map!', {
      value: props,
      size: props.size
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a Map with {props.size} entries. Expected an object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a Set
  if (props instanceof Set) {
    console.error('❌ FileUploadZone: Props is a Set!', {
      value: props,
      size: props.size
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a Set with {props.size} items. Expected an object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a WeakMap
  if (props instanceof WeakMap) {
    console.error('❌ FileUploadZone: Props is a WeakMap!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a WeakMap. Expected an object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a WeakSet
  if (props instanceof WeakSet) {
    console.error('❌ FileUploadZone: Props is a WeakSet!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a WeakSet. Expected an object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a Promise
  if (props instanceof Promise) {
    console.error('❌ FileUploadZone: Props is a Promise!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a Promise. Expected an object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a Proxy
  if (props && typeof props === 'object' && props.constructor && props.constructor.name === 'Proxy') {
    console.error('❌ FileUploadZone: Props is a Proxy!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a Proxy. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a custom class instance (not Object)
  if (props && typeof props === 'object' && props.constructor && props.constructor.name !== 'Object') {
    console.error('❌ FileUploadZone: Props is a custom class instance!', {
      value: props,
      constructorName: props.constructor.name
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a custom class instance: {props.constructor.name}. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function that returns an object
  if (typeof props === 'function' && props.length === 0) {
    try {
      const result = props();
      if (typeof result === 'object' && result !== null) {
        console.error('❌ FileUploadZone: Props is a function that returns an object!', {
          value: props,
          result: result
        });
        return (
          <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
            <div className="text-center">
              <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
              <p className="text-red-600">Props is a function that returns an object. Expected a plain object.</p>
            </div>
          </div>
        );
      }
    } catch (error) {
      // Function call failed, continue with normal processing
    }
  }

  // Check if props is a getter function
  if (typeof props === 'function' && props.name && props.name.startsWith('get')) {
    console.error('❌ FileUploadZone: Props is a getter function!', {
      value: props,
      name: props.name
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a getter function: {props.name}. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a setter function
  if (typeof props === 'function' && props.name && props.name.startsWith('set')) {
    console.error('❌ FileUploadZone: Props is a setter function!', {
      value: props,
      name: props.name
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a setter function: {props.name}. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is an async function
  if (typeof props === 'function' && props.constructor && props.constructor.name === 'AsyncFunction') {
    console.error('❌ FileUploadZone: Props is an async function!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is an async function. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a generator function
  if (typeof props === 'function' && props.constructor && props.constructor.name === 'GeneratorFunction') {
    console.error('❌ FileUploadZone: Props is a generator function!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a generator function. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is an async generator function
  if (typeof props === 'function' && props.constructor && props.constructor.name === 'AsyncGeneratorFunction') {
    console.error('❌ FileUploadZone: Props is an async generator function!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is an async generator function. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a bound function
  if (typeof props === 'function' && props.name && props.name.startsWith('bound ')) {
    console.error('❌ FileUploadZone: Props is a bound function!', {
      value: props,
      name: props.name
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a bound function: {props.name}. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is an arrow function
  if (typeof props === 'function' && props.toString().includes('=>')) {
    console.error('❌ FileUploadZone: Props is an arrow function!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is an arrow function. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a class constructor
  if (typeof props === 'function' && props.toString().includes('class') && props.toString().includes('constructor')) {
    console.error('❌ FileUploadZone: Props is a class constructor!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a class constructor. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a prototype
  if (typeof props === 'function' && props.prototype && Object.keys(props.prototype).length > 0) {
    console.error('❌ FileUploadZone: Props is a function with a prototype!', {
      value: props,
      prototypeKeys: Object.keys(props.prototype)
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a prototype. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a name
  if (typeof props === 'function' && props.name && props.name.length > 0) {
    console.error('❌ FileUploadZone: Props is a function with a name!', {
      value: props,
      name: props.name
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with name: {props.name}. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a length property
  if (typeof props === 'function' && props.length !== undefined) {
    console.error('❌ FileUploadZone: Props is a function with a length property!', {
      value: props,
      length: props.length
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with length: {props.length}. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a toString method
  if (typeof props === 'function' && props.toString && typeof props.toString === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a toString method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a toString method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a call method
  if (typeof props === 'function' && props.call && typeof props.call === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a call method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a call method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with an apply method
  if (typeof props === 'function' && props.apply && typeof props.apply === 'function') {
    console.error('❌ FileUploadZone: Props is a function with an apply method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with an apply method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a bind method
  if (typeof props === 'function' && props.bind && typeof props.bind === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a bind method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a bind method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a constructor property
  if (typeof props === 'function' && props.constructor && typeof props.constructor === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a constructor property!', {
      value: props,
      constructorName: props.constructor.name
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with constructor: {props.constructor.name}. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a prototype property
  if (typeof props === 'function' && props.prototype && typeof props.prototype === 'object') {
    console.error('❌ FileUploadZone: Props is a function with a prototype property!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a prototype property. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a displayName property
  if (typeof props === 'function' && props.displayName && typeof props.displayName === 'string') {
    console.error('❌ FileUploadZone: Props is a function with a displayName property!', {
      value: props,
      displayName: props.displayName
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with displayName: {props.displayName}. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a __proto__ property
  if (typeof props === 'function' && props.__proto__ && typeof props.__proto__ === 'object') {
    console.error('❌ FileUploadZone: Props is a function with a __proto__ property!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a __proto__ property. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a hasOwnProperty method
  if (typeof props === 'function' && props.hasOwnProperty && typeof props.hasOwnProperty === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a hasOwnProperty method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a hasOwnProperty method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with an isPrototypeOf method
  if (typeof props === 'function' && props.isPrototypeOf && typeof props.isPrototypeOf === 'function') {
    console.error('❌ FileUploadZone: Props is a function with an isPrototypeOf method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with an isPrototypeOf method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a propertyIsEnumerable method
  if (typeof props === 'function' && props.propertyIsEnumerable && typeof props.propertyIsEnumerable === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a propertyIsEnumerable method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a propertyIsEnumerable method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a toLocaleString method
  if (typeof props === 'function' && props.toLocaleString && typeof props.toLocaleString === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a toLocaleString method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a toLocaleString method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a valueOf method
  if (typeof props === 'function' && props.valueOf && typeof props.valueOf === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a valueOf method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a valueOf method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a toJSON method
  if (typeof props === 'function' && props.toJSON && typeof props.toJSON === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a toJSON method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a toJSON method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a Symbol.iterator method
  if (typeof props === 'function' && props[Symbol.iterator] && typeof props[Symbol.iterator] === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a Symbol.iterator method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a Symbol.iterator method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a Symbol.asyncIterator method
  if (typeof props === 'function' && props[Symbol.asyncIterator] && typeof props[Symbol.asyncIterator] === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a Symbol.asyncIterator method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a Symbol.asyncIterator method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a Symbol.toStringTag method
  if (typeof props === 'function' && props[Symbol.toStringTag] && typeof props[Symbol.toStringTag] === 'string') {
    console.error('❌ FileUploadZone: Props is a function with a Symbol.toStringTag method!', {
      value: props,
      toStringTag: props[Symbol.toStringTag]
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with Symbol.toStringTag: {props[Symbol.toStringTag]}. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a Symbol.toPrimitive method
  if (typeof props === 'function' && props[Symbol.toPrimitive] && typeof props[Symbol.toPrimitive] === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a Symbol.toPrimitive method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a Symbol.toPrimitive method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a Symbol.hasInstance method
  if (typeof props === 'function' && props[Symbol.hasInstance] && typeof props[Symbol.hasInstance] === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a Symbol.hasInstance method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a Symbol.hasInstance method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a Symbol.isConcatSpreadable method
  if (typeof props === 'function' && props[Symbol.isConcatSpreadable] !== undefined) {
    console.error('❌ FileUploadZone: Props is a function with a Symbol.isConcatSpreadable method!', {
      value: props,
      isConcatSpreadable: props[Symbol.isConcatSpreadable]
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with Symbol.isConcatSpreadable: {props[Symbol.isConcatSpreadable]}. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a Symbol.match method
  if (typeof props === 'function' && props[Symbol.match] && typeof props[Symbol.match] === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a Symbol.match method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a Symbol.match method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a Symbol.matchAll method
  if (typeof props === 'function' && props[Symbol.matchAll] && typeof props[Symbol.matchAll] === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a Symbol.matchAll method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a Symbol.matchAll method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a Symbol.replace method
  if (typeof props === 'function' && props[Symbol.replace] && typeof props[Symbol.replace] === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a Symbol.replace method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a Symbol.replace method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a Symbol.search method
  if (typeof props === 'function' && props[Symbol.search] && typeof props[Symbol.search] === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a Symbol.search method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a Symbol.search method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a Symbol.split method
  if (typeof props === 'function' && props[Symbol.split] && typeof props[Symbol.split] === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a Symbol.split method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a Symbol.split method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a Symbol.species method
  if (typeof props === 'function' && props[Symbol.species] && typeof props[Symbol.species] === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a Symbol.species method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a Symbol.species method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  // Check if props is a function with a Symbol.toPrimitive method
  if (typeof props === 'function' && props[Symbol.toPrimitive] && typeof props[Symbol.toPrimitive] === 'function') {
    console.error('❌ FileUploadZone: Props is a function with a Symbol.toPrimitive method!', {
      value: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Props Type</h2>
          <p className="text-red-600">Props is a function with a Symbol.toPrimitive method. Expected a plain object.</p>
        </div>
      </div>
    );
  }

  let isDragging, isLoading, progress, onDragOver, onDragLeave, onDrop, onFileSelect, acceptedFormats, disabled, title, description, buttonText, className;
  
  try {
    ({
      isDragging,
      isLoading,
      progress,
      onDragOver,
      onDragLeave,
      onDrop,
      onFileSelect,
      acceptedFormats = ['.jtl', '.csv'],
      disabled = false,
      title = 'Upload JMeter Results',
      description = 'Drag and drop your JTL or CSV file here, or click to browse',
      buttonText = 'Select File',
      className = ''
    } = props);
  } catch (error) {
    console.error('❌ FileUploadZone: Error destructuring props:', error);
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Props Destructuring Error</h2>
          <p className="text-red-600">Error destructuring props: {String(error)}</p>
        </div>
      </div>
    );
  }
  // Debug logging
  console.log('🔍 FileUploadZone: Props received:', {
    onFileSelect: typeof onFileSelect,
    onFileSelectValue: onFileSelect,
    isDragging,
    isLoading,
    progress,
    allProps: Object.keys(props)
  });

  // Validate required props
  if (onFileSelect === null || onFileSelect === undefined) {
    console.error('❌ FileUploadZone: onFileSelect prop is null or undefined!', {
      type: typeof onFileSelect,
      value: onFileSelect,
      props: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Missing onFileSelect Prop</h2>
          <p className="text-red-600">onFileSelect prop is null or undefined. Please check component usage.</p>
          <div className="mt-4 text-sm text-red-500">
            <p>Props received: {Object.keys(props).join(', ')}</p>
            <p>onFileSelect type: {typeof onFileSelect}</p>
            <p>onFileSelect value: {String(onFileSelect)}</p>
          </div>
        </div>
      </div>
    );
  }

  if (typeof onFileSelect !== 'function') {
    console.error('❌ FileUploadZone: onFileSelect prop is required and must be a function!', {
      type: typeof onFileSelect,
      value: onFileSelect,
      props: props
    });
    return (
      <div className="mt-8 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Configuration Error</h2>
          <p className="text-red-600">onFileSelect prop is missing or invalid. Please check component configuration.</p>
          <div className="mt-4 text-sm text-red-500">
            <p>Props received: {Object.keys(props).join(', ')}</p>
            <p>onFileSelect type: {typeof onFileSelect}</p>
            <p>onFileSelect value: {String(onFileSelect)}</p>
          </div>
        </div>
      </div>
    );
  }
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('🔍 FileUploadZone: handleFileChange called');
    
    const files = e.target.files;
    if (files && files.length > 0) {
      console.log('🔍 FileUploadZone: File selected:', files[0].name);
      
      try {
        console.log('🔍 FileUploadZone: Calling onFileSelect...');
        await onFileSelect(files[0]);
        console.log('✅ FileUploadZone: onFileSelect completed successfully');
      } catch (error) {
        console.error('❌ FileUploadZone: Error in file selection:', error);
      }
    }
  };

  const isDisabled = disabled || isLoading;

  return (
    <div
      className={`
        mt-8 p-8 border-2 border-dashed rounded-2xl transition-all duration-300 shadow-lg
        ${isDragging 
          ? 'border-blue-500 bg-blue-50 scale-105' 
          : 'border-gray-300 bg-white hover:border-blue-400 hover:bg-blue-50'
        }
        ${isDisabled ? 'opacity-50 pointer-events-none' : ''}
        ${className}
      `}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <div className="text-center">
        <div className="p-4 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
          <Upload className={`h-10 w-10 text-blue-600 ${isLoading ? 'animate-bounce' : ''}`} />
        </div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
        
        <p className="text-gray-600 mb-2">{description}</p>
        
        <p className="text-sm text-gray-500 mb-6">
          Supports: {acceptedFormats.join(', ')}
        </p>

        {/* Progress Bar */}
        {isLoading && progress > 0 && (
          <div className="mb-6">
            <ProgressBar progress={progress} animated={true} />
          </div>
        )}

        {/* Upload Button */}
        <label className={`
          inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white 
          bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 
          focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 cursor-pointer 
          transition-all duration-200 transform hover:scale-105 
          ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}>
          <span>{isLoading ? 'Processing...' : buttonText}</span>
          <input
            type="file"
            className="hidden"
            accept={acceptedFormats.join(',')}
            disabled={isDisabled}
            onChange={handleFileChange}
            multiple={buttonText.includes('Files')}
          />
        </label>
      </div>
    </div>
  );
};