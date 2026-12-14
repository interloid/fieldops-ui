import { Button } from '@/components/ui/button';

export default function PlaygroundPage() {
  return (
    <div className="flex gap-4 p-8">
      <Button>
        Create Work Order
      </Button>

      <Button variant="secondary">
        Cancel
      </Button>

      <Button variant="danger">
        Delete
      </Button>

      <Button loading>
        Saving
      </Button>

      <Button size="lg">
        Large Button
      </Button>
    </div>
  );
}