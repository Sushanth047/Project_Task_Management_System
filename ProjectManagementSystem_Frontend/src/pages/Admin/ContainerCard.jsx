export default function ContainerCard({ title, value }) {
  return (
    <div className="bg-blue-500 text-white p-4 rounded shadow flex flex-col items-center justify-center">
      <div className="text-xl font-bold">{value}</div>
      <div className="capitalize">{title}</div>
    </div>
  );
}
