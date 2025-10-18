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
  customerInquiry: z.string().describe('The customer inquiry or review comment to respond to.'),
  productDetails: z.string().describe('Details about the product the customer is asking about.'),
  vendorResponseTemplates: z.string().optional().describe('Example vendor response templates to use for generating the response'),
  replyType: z.enum(['public', 'private']).optional().describe("The type of reply to generate. Use 'public' for public reviews and 'private' for direct messages."),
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
  prompt: `You are a helpful AI assistant that helps shop vendors respond to customer inquiries and reviews.

  You are provided with the customer's message, details about the product, and the desired reply type (public or private).
  You should generate a response that is helpful, informative, and professional.

  - If the inquiry is a negative review, be empathetic and offer to resolve the issue.
  - If the replyType is 'private', the tone can be more direct and personal.
  - If the replyType is 'public', the tone should be professional and mindful of a wider audience.

  Customer Inquiry: {{{customerInquiry}}}
  Product Details: {{{productDetails}}}
  {{#if replyType}}
  Reply Type: {{{replyType}}}
  {{/if}}
  {{#if vendorResponseTemplates}}
  Vendor Response Templates: {{{vendorResponseTemplates}}}
  {{/if}}

  Generate a suitable response based on the information provided.`,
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
