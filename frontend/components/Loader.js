export default function Loader() {
  return (
    <div className="flex justify-center items-center py-4 space-x-3">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-current"></div>
      <span className="text-sm font-medium">Processing...</span>
    </div>
  );
}