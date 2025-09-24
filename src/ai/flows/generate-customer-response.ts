'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating customer responses.
 *
 * - generateCustomerResponse - A function that generates a response to a customer inquiry.
 * - GenerateCustomerResponseInput - The input type for the generateCustomerResponse function.
 * - GenerateCustomerResponseOutput - The return type for the generateCustomerResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCustomerResponseInputSchema = z.object({
  customerInquiry: z.string().describe('The customer inquiry to respond to.'),
  productDetails: z.string().describe('Details about the product the customer is asking about.'),
  vendorResponseTemplates: z.string().optional().describe('Example vendor response templates to use for generating the response')
});
export type GenerateCustomerResponseInput = z.infer<typeof GenerateCustomerResponseInputSchema>;

const GenerateCustomerResponseOutputSchema = z.object({
  response: z.string().describe('The generated response to the customer inquiry.'),
});
export type GenerateCustomerResponseOutput = z.infer<typeof GenerateCustomerResponseOutputSchema>;

export async function generateCustomerResponse(input: GenerateCustomerResponseInput): Promise<GenerateCustomerResponseOutput> {
  return generateCustomerResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCustomerResponsePrompt',
  input: {schema: GenerateCustomerResponseInputSchema},
  output: {schema: GenerateCustomerResponseOutputSchema},
  prompt: `You are a helpful AI assistant that helps vendors respond to customer inquiries.

  You are provided with the customer inquiry, product details, and optionally, example vendor response templates.
  You should generate a response that is helpful, informative, and professional.

  Customer Inquiry: {{{customerInquiry}}}
  Product Details: {{{productDetails}}}
  Vendor Response Templates: {{{vendorResponseTemplates}}}

  Response:`,,
});

const generateCustomerResponseFlow = ai.defineFlow(
  {
    name: 'generateCustomerResponseFlow',
    inputSchema: GenerateCustomerResponseInputSchema,
    outputSchema: GenerateCustomerResponseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
