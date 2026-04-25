export default function ChecklistLoading() {
  return (
    <div className="space-y-6">
      <div><div className="skeleton h-8 w-56 mb-2" /><div className="skeleton h-5 w-96" /></div>
      <div className="skeleton h-12 w-full rounded-lg" />
      <div className="space-y-3">
        {[1,2,3,4,5].map((i) => (<div key={i} className="skeleton h-24 w-full rounded-lg" />))}
      </div>
    </div>
  );
}
