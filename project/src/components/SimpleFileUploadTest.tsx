import React from 'react';

export const SimpleFileUploadTest: React.FC = () => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('🔍 SimpleFileUploadTest: File input changed');
    const files = e.target.files;
    if (files && files.length > 0) {
      console.log('🔍 SimpleFileUploadTest: File selected:', files[0].name);
      // Just log the file for now, no processing
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-center">Simple File Upload Test</h1>
      
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select File (No Processing):
        </label>
        <input
          type="file"
          accept=".jtl,.csv"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
      </div>

      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <h3 className="font-bold mb-2">Instructions:</h3>
        <p className="text-sm">
          This is a simple file input test. It should work without any errors. 
          If this works but the other components don't, then the issue is with the useFileUpload hook or the FileUploadZone component.
        </p>
      </div>
    </div>
  );
};