-- Add household_id foreign key to persons table
ALTER TABLE persons ADD COLUMN IF NOT EXISTS household_id UUID REFERENCES households(id);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_persons_household_id ON persons(household_id);
