export default function DocumentsLoading() {
  return (
    <div className="space-y-6">
      <div><div className="skeleton h-8 w-48 mb-2" /><div className="skeleton h-5 w-80" /></div>
      <div className="skeleton h-48 w-full rounded-lg" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1,2,3,4,5,6].map((i)=>(<div key={i} className="skeleton h-40 rounded-lg" />))}
      </div>
    </div>
  );
}
